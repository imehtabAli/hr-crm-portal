const XLSX = require('xlsx');
const Candidate = require('../models/Candidate');

// GET /api/candidates
const getCandidates = async (req, res) => {
  try {
    const filter = req.tenantId ? { consultancyId: req.tenantId } : {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.search) {
      filter.$or = [
        { name: { $regex: req.query.search, $options: 'i' } },
        { email: { $regex: req.query.search, $options: 'i' } },
        { phone: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    const candidates = await Candidate.find(filter)
      .populate('consultancyId', 'name')
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(candidates);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/candidates
const createCandidate = async (req, res) => {
  try {
    if (!req.tenantId) {
      return res.status(400).json({ message: 'consultancyId is required' });
    }

    const candidate = await Candidate.create({
      ...req.body,
      consultancyId: req.tenantId,
      uploadedBy: req.user._id
    });

    res.status(201).json(candidate);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/candidates/bulk-upload (500 - 5,000 rows .xlsx/.csv)
const bulkUploadCandidates = async (req, res) => {
  try {
    if (!req.tenantId) {
      return res.status(400).json({ message: 'consultancyId is required for bulk upload' });
    }
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload an Excel (.xlsx) or CSV (.csv) file' });
    }

    const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

    if (!rows.length) {
      return res.status(400).json({ message: 'Uploaded file is empty' });
    }

    const docs = rows
      .map((row) => ({
        name: String(row.name || row.Name || '').trim(),
        email: String(row.email || row.Email || '').trim().toLowerCase(),
        phone: String(row.phone || row.Phone || '').trim(),
        skills: row.skills || row.Skills
          ? String(row.skills || row.Skills).split(',').map((s) => s.trim()).filter(Boolean)
          : [],
        experience: String(row.experience || row.Experience || '0 years').trim(),
        currentLocation: String(row.currentLocation || row.Location || '').trim(),
        status: 'NEW',
        consultancyId: req.tenantId,
        uploadedBy: req.user._id
      }))
      .filter((d) => d.name && d.phone);

    if (!docs.length) {
      return res.status(400).json({ message: 'No valid rows found. Ensure columns include name and phone.' });
    }

    const inserted = await Candidate.insertMany(docs, { ordered: false });
    res.status(201).json({
      message: `${inserted.length} candidates uploaded successfully`,
      count: inserted.length
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/candidates/:id
const updateCandidate = async (req, res) => {
  try {
    const query = req.tenantId
      ? { _id: req.params.id, consultancyId: req.tenantId }
      : { _id: req.params.id };

    const updated = await Candidate.findOneAndUpdate(query, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: 'Candidate not found' });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/candidates/:id
const deleteCandidate = async (req, res) => {
  try {
    const query = req.tenantId
      ? { _id: req.params.id, consultancyId: req.tenantId }
      : { _id: req.params.id };

    const deleted = await Candidate.findOneAndDelete(query);
    if (!deleted) return res.status(404).json({ message: 'Candidate not found' });

    res.json({ message: 'Candidate deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getCandidates,
  createCandidate,
  bulkUploadCandidates,
  updateCandidate,
  deleteCandidate
};