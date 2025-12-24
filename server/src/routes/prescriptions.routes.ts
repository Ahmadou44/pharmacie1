import { Router, Request, Response } from 'express';
import { prisma } from '../index';
import { authenticateToken, authorizeRole } from '../middleware/auth.middleware';

const router = Router();

// Upload prescription
router.post('/upload', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { fileUrl, fileName, doctorId } = req.body;

    if (!fileUrl || !fileName) {
      res.status(400).json({ error: 'File URL and name required' });
      return;
    }

    const prescription = await prisma.prescription.create({
      data: {
        patientId: userId,
        fileUrl,
        fileName,
        doctorId,
        status: 'PENDING',
      },
    });

    res.status(201).json({
      success: true,
      data: prescription,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Get user prescriptions
router.get('/', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { status, limit = 20, page = 1 } = req.query;

    const skip = (Number(page) - 1) * Number(limit);

    const where: any = { patientId: userId };
    if (status) {
      where.status = status;
    }

    const prescriptions = await prisma.prescription.findMany({
      where,
      include: {
        doctor: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: Number(limit),
    });

    const total = await prisma.prescription.count({ where });

    res.status(200).json({
      success: true,
      data: prescriptions,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Get prescription details
router.get('/:prescriptionId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { prescriptionId } = req.params;

    const prescription = await prisma.prescription.findUnique({
      where: { id: prescriptionId },
      include: {
        doctor: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        validatedByPharmacist: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!prescription) {
      res.status(404).json({ error: 'Prescription not found' });
      return;
    }

    res.status(200).json({
      success: true,
      data: prescription,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Validate prescription (pharmacist only)
router.put('/:prescriptionId/validate', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { prescriptionId } = req.params;
    const userId = (req as any).user.id;
    const { status, rejectionReason } = req.body;

    if (!status || (status !== 'VALIDATED' && status !== 'REJECTED')) {
      res.status(400).json({ error: 'Invalid status' });
      return;
    }

    const prescription = await prisma.prescription.update({
      where: { id: prescriptionId },
      data: {
        status,
        validatedByPharmacistId: userId,
        validatedAt: new Date(),
        rejectionReason: status === 'REJECTED' ? rejectionReason : null,
      },
    });

    res.status(200).json({
      success: true,
      data: prescription,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Delete prescription
router.delete('/:prescriptionId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { prescriptionId } = req.params;

    await prisma.prescription.delete({
      where: { id: prescriptionId },
    });

    res.status(200).json({
      success: true,
      message: 'Prescription deleted',
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

export default router;
