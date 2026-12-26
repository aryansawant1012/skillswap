import { Router } from 'express';
import {
  getMyCertificates,
  verifyCertificate,
  issueCertificate,
} from '../controllers/certificate.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// Public verification endpoint
router.get('/verify/:code', verifyCertificate);

// Protected learner certificates
router.get('/my', authenticate, getMyCertificates);

// Protected issuance endpoint
router.post('/issue', authenticate, issueCertificate);

export default router;
