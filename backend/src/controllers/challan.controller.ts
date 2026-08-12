import { Request, Response } from "express";
import { prisma } from "../utils/prisma";
import { AuthRequest } from "../middleware/auth.middleware";

export const getChallans = async (
  _req: Request,
  res: Response
) => {
  try {
    const challans = await prisma.challan.findMany({
      include: {
        customer: true,
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
        items: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.json({
      success: true,
      data: challans,
    });
  } catch (error) {
    console.error("Get challans error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch challans",
    });
  }
};

export const getChallanById = async (
  req: Request,
  res: Response
) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid challan ID",
      });
    }

    const challan = await prisma.challan.findUnique({
      where: { id },
      include: {
        customer: true,
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
        items: true,
      },
    });

    if (!challan) {
      return res.status(404).json({
        success: false,
        message: "Challan not found",
      });
    }

    return res.json({
      success: true,
      data: challan,
    });
  } catch (error) {
    console.error("Get challan error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch challan",
    });
  }
};

export const createChallan = async (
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

    const {
      challanNumber,
      customerId,
      items,
    } = req.body;

    const parsedCustomerId = Number(customerId);

    if (
      !challanNumber ||
      !Number.isInteger(parsedCustomerId) ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "challanNumber, valid customerId, and at least one item are required",
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      const customer = await tx.customer.findUnique({
        where: {
          id: parsedCustomerId,
        },
      });

      if (!customer) {
        throw new Error("CUSTOMER_NOT_FOUND");
      }

      let totalQuantity = 0;

      const preparedItems = [];

      for (const item of items) {
        const productId = Number(item.productId);
        const quantity = Number(item.quantity);

        if (
          !Number.isInteger(productId) ||
          !Number.isInteger(quantity) ||
          quantity <= 0
        ) {
          throw new Error("INVALID_ITEM");
        }

        const product = await tx.product.findUnique({
          where: {
            id: productId,
          },
        });

        if (!product) {
          throw new Error("PRODUCT_NOT_FOUND");
        }

        if (product.currentStock < quantity) {
          throw new Error(`INSUFFICIENT_STOCK:${product.name}`);
        }

        totalQuantity += quantity;

        preparedItems.push({
          productId: product.id,
          productName: product.name,
          sku: product.sku,
          unitPrice: product.unitPrice,
          quantity,
        });
      }

      const challan = await tx.challan.create({
        data: {
          challanNumber,
          customerId: parsedCustomerId,
          status: "DRAFT",
          totalQuantity,
          createdById: req.user!.userId,
          items: {
            create: preparedItems,
          },
        },
        include: {
          customer: true,
          items: true,
        },
      });

      return challan;
    });

    return res.status(201).json({
      success: true,
      message: "Challan created successfully",
      data: result,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "CUSTOMER_NOT_FOUND") {
        return res.status(404).json({
          success: false,
          message: "Customer not found",
        });
      }

      if (error.message === "PRODUCT_NOT_FOUND") {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      if (error.message === "INVALID_ITEM") {
        return res.status(400).json({
          success: false,
          message: "Invalid challan item",
        });
      }

      if (error.message.startsWith("INSUFFICIENT_STOCK:")) {
        const productName =
          error.message.split(":")[1];

        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${productName}`,
        });
      }
    }

    console.error("Create challan error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create challan",
    });
  }
};

export const confirmChallan = async (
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

    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid challan ID",
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      const challan = await tx.challan.findUnique({
        where: { id },
        include: {
          items: true,
        },
      });

      if (!challan) {
        throw new Error("CHALLAN_NOT_FOUND");
      }

      if (challan.status !== "DRAFT") {
        throw new Error("CHALLAN_NOT_DRAFT");
      }

      for (const item of challan.items) {
        const product = await tx.product.findUnique({
          where: {
            id: item.productId,
          },
        });

        if (!product) {
          throw new Error(`PRODUCT_NOT_FOUND:${item.productName}`);
        }

        if (product.currentStock < item.quantity) {
          throw new Error(
            `INSUFFICIENT_STOCK:${product.name}`
          );
        }

        await tx.product.update({
          where: {
            id: product.id,
          },
          data: {
            currentStock: {
              decrement: item.quantity,
            },
          },
        });

        await tx.stockMovement.create({
          data: {
            productId: product.id,
            quantity: item.quantity,
            type: "OUT",
            reason: `Challan ${challan.challanNumber} confirmed`,
            createdById: req.user!.userId,
          },
        });
      }

      return tx.challan.update({
        where: {
          id,
        },
        data: {
          status: "CONFIRMED",
        },
        include: {
          customer: true,
          items: true,
        },
      });
    });

    return res.json({
      success: true,
      message: "Challan confirmed successfully",
      data: result,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "CHALLAN_NOT_FOUND") {
        return res.status(404).json({
          success: false,
          message: "Challan not found",
        });
      }

      if (error.message === "CHALLAN_NOT_DRAFT") {
        return res.status(400).json({
          success: false,
          message: "Only DRAFT challans can be confirmed",
        });
      }

      if (error.message.startsWith("PRODUCT_NOT_FOUND:")) {
        return res.status(404).json({
          success: false,
          message: `Product not found: ${error.message.split(":")[1]}`,
        });
      }

      if (error.message.startsWith("INSUFFICIENT_STOCK:")) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${error.message.split(":")[1]}`,
        });
      }
    }

    console.error("Confirm challan error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to confirm challan",
    });
  }
};