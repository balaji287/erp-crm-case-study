import { Request, Response } from "express";
import { prisma } from "../utils/prisma";
import { AuthRequest } from "../middleware/auth.middleware";

export const getStockMovements = async (
  _req: Request,
  res: Response
) => {
  try {
    const movements = await prisma.stockMovement.findMany({
      include: {
        product: true,
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.json({
      success: true,
      data: movements,
    });
  } catch (error) {
    console.error("Get stock movements error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch stock movements",
    });
  }
};

export const getStockMovementById = async (
  req: Request,
  res: Response
) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid stock movement ID",
      });
    }

    const movement = await prisma.stockMovement.findUnique({
      where: { id },
      include: {
        product: true,
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    if (!movement) {
      return res.status(404).json({
        success: false,
        message: "Stock movement not found",
      });
    }

    return res.json({
      success: true,
      data: movement,
    });
  } catch (error) {
    console.error("Get stock movement error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch stock movement",
    });
  }
};

export const createStockMovement = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const { productId, quantity, type, reason } = req.body;

    const parsedProductId = Number(productId);
    const parsedQuantity = Number(quantity);

    if (
      !Number.isInteger(parsedProductId) ||
      !Number.isInteger(parsedQuantity) ||
      parsedQuantity <= 0 ||
      !["IN", "OUT"].includes(type) ||
      !reason
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Valid productId, positive quantity, type (IN/OUT), and reason are required",
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({
        where: {
          id: parsedProductId,
        },
      });

      if (!product) {
        throw new Error("PRODUCT_NOT_FOUND");
      }

      let newStock = product.currentStock;

      if (type === "IN") {
        newStock += parsedQuantity;
      } else {
        if (parsedQuantity > product.currentStock) {
          throw new Error("INSUFFICIENT_STOCK");
        }

        newStock -= parsedQuantity;
      }

      const updatedProduct = await tx.product.update({
        where: {
          id: parsedProductId,
        },
        data: {
          currentStock: newStock,
        },
      });

      const movement = await tx.stockMovement.create({
        data: {
          productId: parsedProductId,
          quantity: parsedQuantity,
          type,
          reason,
          createdById: req.user!.userId,
        },
      });

      return {
        movement,
        updatedProduct,
      };
    });

    return res.status(201).json({
      success: true,
      message: "Stock movement created successfully",
      data: result,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "PRODUCT_NOT_FOUND") {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      if (error.message === "INSUFFICIENT_STOCK") {
        return res.status(400).json({
          success: false,
          message: "Insufficient stock",
        });
      }
    }

    console.error("Create stock movement error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create stock movement",
    });
  }
};