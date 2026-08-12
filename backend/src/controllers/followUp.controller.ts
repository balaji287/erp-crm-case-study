import { Request, Response } from "express";
import { prisma } from "../utils/prisma";
import { AuthRequest } from "../middleware/auth.middleware";

export const getFollowUps = async (
  _req: Request,
  res: Response
) => {
  try {
    const followUps = await prisma.followUp.findMany({
      include: {
        customer: true,
        user: {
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
      data: followUps,
    });
  } catch (error) {
    console.error("Get follow-ups error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch follow-ups",
    });
  }
};

export const getFollowUpById = async (
  req: Request,
  res: Response
) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid follow-up ID",
      });
    }

    const followUp = await prisma.followUp.findUnique({
      where: { id },
      include: {
        customer: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    if (!followUp) {
      return res.status(404).json({
        success: false,
        message: "Follow-up not found",
      });
    }

    return res.json({
      success: true,
      data: followUp,
    });
  } catch (error) {
    console.error("Get follow-up error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch follow-up",
    });
  }
};

export const createFollowUp = async (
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

    const { customerId, note } = req.body;

    const parsedCustomerId = Number(customerId);

    if (
      !Number.isInteger(parsedCustomerId) ||
      !note ||
      typeof note !== "string" ||
      !note.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid customerId and note are required",
      });
    }

    const customer = await prisma.customer.findUnique({
      where: {
        id: parsedCustomerId,
      },
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    const followUp = await prisma.followUp.create({
      data: {
        customerId: parsedCustomerId,
        userId: req.user.userId,
        note: note.trim(),
      },
      include: {
        customer: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    return res.status(201).json({
      success: true,
      message: "Follow-up created successfully",
      data: followUp,
    });
  } catch (error) {
    console.error("Create follow-up error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create follow-up",
    });
  }
};

export const updateFollowUp = async (
  req: Request,
  res: Response
) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid follow-up ID",
      });
    }

    const { note } = req.body;

    if (
      !note ||
      typeof note !== "string" ||
      !note.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid note is required",
      });
    }

    const existingFollowUp = await prisma.followUp.findUnique({
      where: { id },
    });

    if (!existingFollowUp) {
      return res.status(404).json({
        success: false,
        message: "Follow-up not found",
      });
    }

    const followUp = await prisma.followUp.update({
      where: { id },
      data: {
        note: note.trim(),
      },
      include: {
        customer: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    return res.json({
      success: true,
      message: "Follow-up updated successfully",
      data: followUp,
    });
  } catch (error) {
    console.error("Update follow-up error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update follow-up",
    });
  }
};

export const deleteFollowUp = async (
  req: Request,
  res: Response
) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid follow-up ID",
      });
    }

    const existingFollowUp = await prisma.followUp.findUnique({
      where: { id },
    });

    if (!existingFollowUp) {
      return res.status(404).json({
        success: false,
        message: "Follow-up not found",
      });
    }

    await prisma.followUp.delete({
      where: { id },
    });

    return res.json({
      success: true,
      message: "Follow-up deleted successfully",
    });
  } catch (error) {
    console.error("Delete follow-up error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete follow-up",
    });
  }
};