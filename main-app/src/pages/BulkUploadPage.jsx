import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  LinearProgress,
  Alert,
  Card,
  CardContent,
  Grid,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  IconButton,
  Collapse,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
} from '@mui/material';
import {
  CloudUpload as UploadIcon,
  Download as DownloadIcon,
  CheckCircle as SuccessIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  Description as TemplateIcon,
  Delete as DeleteIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Warning as WarningIcon,
} from '@mui/icons-material';
import { bulkUpload, downloadBulkTemplate, validateFile, previewCSV } from '../api/bulkUpload';
import { toast } from 'react-toastify';
import './BulkUploadPage.css';

const BulkUploadPage = () => {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [uploadResult, setUploadResult] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [useMock, setUseMock] = useState(false);

  const handleFileChange = async (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      const validation = validateFile(selectedFile);
      if (validation.valid) {
        setFile(selectedFile);
        setMessage('');
        setError('');
        setUploadResult(null);
        
        // Preview CSV content
        try {
          const preview = await previewCSV(selectedFile);
          setPreviewData(preview);
          setShowPreview(true);
        } catch (err) {
          console.error('Preview error:', err);
        }
      } else {
        setError(validation.error);
        setFile(null);
        setPreviewData(null);
        setShowPreview(false);
        e.target.value = '';
      }
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      await downloadBulkTemplate();
      toast.success('Template downloaded successfully!');
    } catch (err) {
      toast.error(err.message || 'Failed to download template');
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file first');
      return;
    }

    setUploading(true);
    setProgress(0);
    setMessage('');
    setError('');
    setUploadResult(null);

    try {
      // Use mock mode if enabled or fallback
      const response = await bulkUpload(file, (percent) => {
        setProgress(percent);
      }, useMock);
      
      console.log('Upload response:', response.data);
      
      if (response.data.success) {
        setUploadResult(response.data);
        
        if (response.data.is_mock) {
          setMessage(`[MOCK MODE] ${response.data.message || `Upload simulation complete! ${response.data.success_count || 0} users would be created.`}`);
          toast.info('Mock mode: Backend not connected. This is a simulation.');
        } else {
          setMessage(`Upload successful! ${response.data.success_count || 0} users created successfully.`);
          toast.success(`Upload successful! ${response.data.success_count} users created`);
        }
        
        // Clear file after successful upload
        setFile(null);
        setPreviewData(null);
        setShowPreview(false);
        document.getElementById('file-input').value = '';
        
        // Redirect after 3 seconds for real upload, stay for mock
        if (!response.data.is_mock) {
          setTimeout(() => {
            navigate('/users');
          }, 3000);
        }
      } else {
        setError(response.data.message || 'Upload failed');
      }
    } catch (err) {
      console.error('Upload error:', err);
      setError(err.message || 'Upload failed. Please check your file and try again.');
      toast.error(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const clearFile = () => {
    setFile(null);
    setPreviewData(null);
    setShowPreview(false);
    setError('');
    setMessage('');
    setUploadResult(null);
    document.getElementById('file-input').value = '';
  };

  const toggleMockMode = () => {
    setUseMock(!useMock);
    toast.info(`Mock mode ${!useMock ? 'enabled' : 'disabled'}. ${!useMock ? 'Uploads will be simulated.' : 'Will try real backend.'}`);
  };

  const instructions = [
    'Download the template file using the button above',
    'Fill in user details in the template (do not change column headers)',
    'Required fields: user_id and email',
    'Save the file as CSV format',
    'Upload the filled file using the upload button',
    'Wait for processing and confirmation'
  ];

  return (
    <div className="bulk-upload-page">
      <Container maxWidth="lg">
        {/* Header */}
        <div className="page-header">
          <div className="header-icon">
            <UploadIcon />
          </div>
          <div>
            <Typography variant="h4" className="page-title">
              Bulk User Upload
            </Typography>
            <Typography variant="body2" className="page-subtitle">
              Upload multiple users at once using CSV file
            </Typography>
          </div>
        </div>

        {/* Mock Mode Toggle */}
        <div className="mock-mode-toggle">
          <Chip
            label={useMock ? "Mock Mode: ON" : "Mock Mode: OFF"}
            onClick={toggleMockMode}
            color={useMock ? "warning" : "default"}
            icon={<WarningIcon />}
            variant={useMock ? "filled" : "outlined"}
          />
          <Typography variant="caption" className="mock-mode-hint">
            {useMock ? "Uploads will be simulated (no actual database changes)" : "Uploads will use real backend"}
          </Typography>
        </div>

        <Grid container spacing={3}>
          {/* Left Column - Upload Area */}
          <Grid item xs={12} md={7}>
            <Card className="upload-card">
              <CardContent>
                <Typography variant="h6" className="card-title">
                  Upload Users
                </Typography>
                <Typography variant="body2" className="card-subtitle">
                  Select a CSV file to bulk upload users
                </Typography>

                {/* File Upload Area */}
                <div 
                  className={`upload-area ${file ? 'has-file' : ''} ${uploading ? 'uploading' : ''}`}
                  onClick={() => !uploading && document.getElementById('file-input').click()}
                >
                  <input
                    id="file-input"
                    type="file"
                    onChange={handleFileChange}
                    accept=".csv"
                    disabled={uploading}
                    style={{ display: 'none' }}
                  />
                  <div className="upload-icon">
                    <UploadIcon />
                  </div>
                  <Typography variant="body1" className="upload-text">
                    {file ? file.name : 'Click or drag file to upload'}
                  </Typography>
                  <Typography variant="caption" className="upload-hint">
                    Supported format: CSV (Max 10MB)
                  </Typography>
                  {file && !uploading && (
                    <IconButton 
                      className="clear-file-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        clearFile();
                      }}
                    >
                      <DeleteIcon />
                    </IconButton>
                  )}
                </div>

                {/* Preview Section */}
                {previewData && showPreview && !uploading && (
                  <Collapse in={showPreview}>
                    <div className="preview-section">
                      <div className="preview-header">
                        <Typography variant="subtitle2">
                          File Preview: {previewData.fileName}
                        </Typography>
                        <Typography variant="caption">
                          Total Rows: {previewData.totalRows}
                        </Typography>
                      </div>
                      <TableContainer component={Paper} className="preview-table">
                        <Table size="small">
                          <TableHead>
                            <TableRow>
                              {previewData.headers.map((header, idx) => (
                                <TableCell key={idx} className="preview-header-cell">
                                  {header}
                                </TableCell>
                              ))}
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {previewData.previewRows.map((row, idx) => (
                              <TableRow key={idx}>
                                {previewData.headers.map((header, colIdx) => (
                                  <TableCell key={colIdx} className="preview-cell">
                                    {row[header] || '-'}
                                  </TableCell>
                                ))}
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                      {previewData.totalRows > 5 && (
                        <Typography variant="caption" className="preview-note">
                          Showing first 5 rows of {previewData.totalRows} total rows
                        </Typography>
                      )}
                    </div>
                  </Collapse>
                )}

                {/* Progress Bar */}
                {uploading && (
                  <div className="progress-section">
                    <div className="progress-label">
                      <span>Uploading...</span>
                      <span>{progress}%</span>
                    </div>
                    <LinearProgress 
                      variant="determinate" 
                      value={progress} 
                      className="progress-bar"
                    />
                  </div>
                )}

                {/* Success Message */}
                {message && (
                  <Alert 
                    icon={<SuccessIcon />} 
                    severity="success" 
                    className="alert-message"
                    onClose={() => setMessage('')}
                  >
                    {message}
                  </Alert>
                )}

                {/* Error Message */}
                {error && (
                  <Alert 
                    icon={<ErrorIcon />} 
                    severity="error" 
                    className="alert-message"
                    onClose={() => setError('')}
                  >
                    {error}
                  </Alert>
                )}

                {/* Upload Result Summary */}
                {uploadResult && (
                  <div className="result-summary">
                    <div className="result-header">
                      <Typography variant="subtitle2" className="result-title">
                        Upload Summary
                      </Typography>
                      {uploadResult.errors && uploadResult.errors.length > 0 && (
                        <Button
                          size="small"
                          onClick={() => setShowErrors(!showErrors)}
                          className="toggle-errors-btn"
                        >
                          {showErrors ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                          {showErrors ? 'Hide Errors' : `Show Errors (${uploadResult.errors.length})`}
                        </Button>
                      )}
                    </div>
                    <div className="result-stats">
                      <div className="stat-item success">
                        <SuccessIcon />
                        <span>Success: {uploadResult.success_count || 0}</span>
                      </div>
                      <div className="stat-item error">
                        <ErrorIcon />
                        <span>Failed: {uploadResult.failed_count || 0}</span>
                      </div>
                      <div className="stat-item total">
                        <InfoIcon />
                        <span>Total: {uploadResult.total || (uploadResult.success_count + uploadResult.failed_count)}</span>
                      </div>
                    </div>
                    
                    {/* Error List */}
                    <Collapse in={showErrors}>
                      <div className="error-list">
                        <Typography variant="subtitle2" className="error-list-title">
                          Error Details:
                        </Typography>
                        <ul>
                          {uploadResult.errors?.map((err, idx) => (
                            <li key={idx}>{err}</li>
                          ))}
                        </ul>
                      </div>
                    </Collapse>
                    
                    {/* Generated Passwords */}
                    {uploadResult.created_users && uploadResult.created_users.length > 0 && (
                      <div className="generated-passwords">
                        <Typography variant="subtitle2">
                          Generated Passwords:
                        </Typography>
                        <TableContainer component={Paper} className="password-table">
                          <Table size="small">
                            <TableHead>
                              <TableRow>
                                <TableCell>User ID</TableCell>
                                <TableCell>Email</TableCell>
                                <TableCell>Password</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {uploadResult.created_users.map((user, idx) => (
                                <TableRow key={idx}>
                                  <TableCell>{user.user_id}</TableCell>
                                  <TableCell>{user.email}</TableCell>
                                  <TableCell className="password-cell">{user.password}</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </TableContainer>
                        <Typography variant="caption" className="password-note">
                          Note: Users must change their password on first login
                        </Typography>
                      </div>
                    )}
                    
                    {/* Mock Mode Notice */}
                    {uploadResult.is_mock && (
                      <Alert severity="info" className="mock-notice">
                        <strong>Mock Mode Simulation:</strong> This was a test upload. No actual users were created in the database.
                      </Alert>
                    )}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="action-buttons">
                  <Button
                    variant="outlined"
                    startIcon={<DownloadIcon />}
                    onClick={handleDownloadTemplate}
                    disabled={uploading}
                    className="action-btn download-btn"
                  >
                    Download Template
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<UploadIcon />}
                    onClick={handleUpload}
                    disabled={uploading || !file}
                    className="action-btn upload-btn"
                  >
                    {uploading ? 'Uploading...' : 'Upload Users'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </Grid>

          {/* Right Column - Instructions */}
          <Grid item xs={12} md={5}>
            <Card className="instructions-card">
              <CardContent>
                <div className="instructions-header">
                  <InfoIcon className="instructions-icon" />
                  <Typography variant="h6">
                    How to Bulk Upload
                  </Typography>
                </div>
                <List className="instructions-list">
                  {instructions.map((instruction, index) => (
                    <ListItem key={index} className="instruction-item">
                      <ListItemIcon>
                        <div className="step-number">{index + 1}</div>
                      </ListItemIcon>
                      <ListItemText primary={instruction} />
                    </ListItem>
                  ))}
                </List>
                <Divider className="divider" />
                <div className="tips-section">
                  <Typography variant="subtitle2" className="tips-title">
                    <TemplateIcon /> Template Tips
                  </Typography>
                  <ul className="tips-list">
                    <li>Required fields: <strong>user_id</strong> and <strong>email</strong></li>
                    <li>Email addresses and user IDs must be unique</li>
                    <li>Password auto-generated: user_id@last4digits of mobile</li>
                    <li>Default password: user_id@123 (if no mobile number)</li>
                    <li>Role options: STUDENT, TEACHER, STAFF, ADMIN, SUPER_ADMIN</li>
                    <li>Remove empty rows before uploading</li>
                    <li>Maximum file size: 10MB</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </div>
  );
};

export default BulkUploadPage;