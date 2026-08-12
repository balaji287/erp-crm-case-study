import { Request, Response } from "express";
import { prisma } from "../utils/prisma";

export const getDashboard = async (
  _req: Request,
  res: Response
) => {
  try {
    const [
      totalCustomers,
      activeCustomers,
      totalProducts,
      lowStockProducts,
      totalStockQuantity,
      totalChallans,
      draftChallans,
      confirmedChallans,
      recentStockMovements,
      recentFollowUps,
    ] = await Promise.all([
      prisma.customer.count(),

      prisma.customer.count({
        where: {
          status: "ACTIVE",
        },
      }),

      prisma.product.count(),

      prisma.product.count({
        where: {
          currentStock: {
            lte: prisma.product.fields.minStock,
          },
        },
      }),

      prisma.product.aggregate({
        _sum: {
          currentStock: true,
        },
      }),

      prisma.challan.count(),

      prisma.challan.count({
        where: {
          status: "DRAFT",
        },
      }),

      prisma.challan.count({
        where: {
          status: "CONFIRMED",
        },
      }),

      prisma.stockMovement.findMany({
        take: 5,
        orderBy: {
          createdAt: "desc",
        },
        include: {
          product: {
            select: {
              id: true,
              name: true,
              sku: true,
            },
          },
          createdBy: {
            select: {
              id: true,
              name: true,
              role: true,
            },
          },
        },
      }),

      prisma.followUp.findMany({
        take: 5,
        orderBy: {
          createdAt: "desc",
        },
        include: {
          customer: {
            select: {
              id: true,
              name: true,
              mobile: true,
            },
          },
          user: {
            select: {
              id: true,
              name: true,
              role: true,
            },
          },
        },
      }),
    ]);

    return res.json({
      success: true,
      data: {
        customers: {
          total: totalCustomers,
          active: activeCustomers,
        },

        products: {
          total: totalProducts,
          lowStock: lowStockProducts,
          totalStockQuantity:
            totalStockQuantity._sum.currentStock ?? 0,
        },

        challans: {
          total: totalChallans,
          draft: draftChallans,
          confirmed: confirmedChallans,
        },

        recentStockMovements,
        recentFollowUps,
      },
    });
  } catch (error) {
    console.error("Dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard",
    });
  }
};