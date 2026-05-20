import React, { useState, useRef, useCallback, useEffect } from "react";
import { createPortal } from "react-dom";
import { useDispatch, useSelector } from "react-redux";
// @ts-ignore - Panel is exposed from commonApp webpack container
import Panel from "commonApp/Panel";
// @ts-ignore - NotificationAlert is exposed from commonApp webpack container
import NotificationAlert from "commonApp/NotificationAlert";
import Step1DownloadTemplate from "./Step1DownloadTemplate";
import Step2UploadFile from "./Step2UploadFile";
import { downloadUserTemplate, downloadUserTemplateWithDropdowns } from "../../utils/templateDownloadService";
import { parseExcelFile, ValidationError } from "../../utils/excelParserService";
import { saveBulkUsers } from "../../services/bulkUserSaveService";
import { fetchUsers, fetchUserHierarchy } from '../../store/Reducers/userSlice';
import type { RootState } from '../../store/configureStore';
import "./BulkUploadPanel.scss";

interface BulkUploadPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onDownload?: () => void;
  /** Optional custom parser for alternate templates (e.g., reporting structure) */
  parseFile?: (file: File, users: any[]) => Promise<any>;
  /** Optional custom save handler for alternate templates */
  saveHandler?: (data: any[]) => Promise<any>;
  /** Optional departments list provided by parent (string labels) */
  departments?: string[] | { value: string; label: string }[];
}

const BulkUploadPanel: React.FC<BulkUploadPanelProps> = ({
  isOpen,
  onClose,
  onDownload,
  parseFile,
  saveHandler,
  departments,
}) => {
  const dispatch = useDispatch();
  const currentUsers = useSelector((state: RootState) => state.users.users);
  const rolesInStore = useSelector((state: RootState) => (state as any).roles?.roles ?? []);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  // When an error should wait until the UI progress finishes animating,
  // we store it here and set it only after the child notifies completion.
  const [pendingUploadError, setPendingUploadError] = useState<string | null>(null);
  const [uploadSucceeded, setUploadSucceeded] = useState(false);
  const [parseCompleted, setParseCompleted] = useState(false);
  const [parseHasErrors, setParseHasErrors] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [canSubmit, setCanSubmit] = useState(false);
  const [parsedUsers, setParsedUsers] = useState<any[]>([]);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successNotification, setSuccessNotification] = useState({
    open: false,
    message: "",
  });

  // Reset all upload-related state to initial values
  const resetPanelState = () => {
    setUploadedFile(null);
    setUploadProgress(0);
    setUploadError(null);
    setPendingUploadError(null);
    setUploadSucceeded(false);
    setParseCompleted(false);
    setParseHasErrors(false);
    setIsUploading(false);
    setCanSubmit(false);
    setParsedUsers([]);
    setValidationErrors([]);
    setIsSubmitting(false);
    setSuccessNotification({ open: false, message: '' });
  };

  // Ensure panel is clean each time it is opened so previous errors don't persist
  useEffect(() => {
    if (isOpen) {
      resetPanelState();
    }
    // Intentionally only run when opening the panel
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Throttled progress update to ensure smooth UI rendering and perfect synchronization
  const progressUpdateRef = useRef<number | null>(null);
  const lastProgressRef = useRef<number>(0);

  const updateProgressSmoothly = useCallback((progress: number) => {
    // Round progress to ensure clean integer values (0-100)
    const roundedProgress = Math.min(100, Math.max(0, Math.round(progress)));
    
    // Only update if the value actually changed (avoid unnecessary re-renders)
    if (roundedProgress !== lastProgressRef.current) {
      lastProgressRef.current = roundedProgress;
      
      // Cancel any pending animation frame
      if (progressUpdateRef.current !== null) {
        cancelAnimationFrame(progressUpdateRef.current);
      }
      
      // Use requestAnimationFrame for smooth, synchronized updates
      progressUpdateRef.current = requestAnimationFrame(() => {
        setUploadProgress(roundedProgress);
        progressUpdateRef.current = null;
      });
    }
  }, []);

  // Cleanup animation frame on unmount
  useEffect(() => {
    return () => {
      if (progressUpdateRef.current !== null) {
        cancelAnimationFrame(progressUpdateRef.current);
      }
    };
  }, []);

  const handleDownloadTemplate = async () => {
    try {
      // Prefer prop-provided download handler when present (e.g., reporting template)
      if (typeof onDownload === 'function') {
        onDownload();
        return;
      }

      // Try advanced ExcelJS template with dropdowns; fallback to simple XLSX method on error
      try {
        // Pass current store data when available to avoid additional network calls
        await downloadUserTemplateWithDropdowns({
          roles: rolesInStore,
          reportingUsers: currentUsers,
          departments: departments ?? undefined,
        });
      } catch (err) {
        console.warn('Advanced template generation failed, falling back to simple template:', err);
        // Fallback to original simple template; include debug messages from failure
        const debugMessages = [
          'Advanced template generation failed; falling back to simple template.',
          `Error: ${err?.message ?? String(err)}`,
        ];
        downloadUserTemplate(debugMessages);
      }

      console.log("Template downloaded successfully");
    } catch (error) {
      console.error("Error downloading template:", error);
      setUploadError("Failed to download template. Please try again.");
    }
  };

  // Helper function to validate reporting structure file names
  const validateReportingStructureFile = (file: File): boolean => {
    if (typeof onDownload !== 'function') {
      return true; // Not a reporting structure upload
    }

    try {
      const fname = (file.name || '').toString().toLowerCase();
      if (!fname.includes('reporting_structure_template')) {
        const msg = 'The contents in the file does not match the expected format.';
        console.warn('Rejected file for reporting structure upload:', file.name);
        setUploadError(msg);
        setIsUploading(false);
        setUploadProgress(0);
        setUploadedFile(null);
        return false;
      }
      return true;
    } catch (e) {
      // Ignore filename check failures and continue to parsing
      console.warn('Filename validation check failed:', e);
      return true;
    }
  };

  // Helper function to parse file using either custom parser or default Excel parser
  const parseFileWithHandler = async (file: File) => {
    let parsedResult: any = null;
    let errors: any[] = [];

    if (typeof parseFile === 'function') {
      parsedResult = await parseFile(file, currentUsers);
      // parseReportingStructureFile returns {data, errors, validationErrors}
      if (parsedResult) {
        const parsedArray = parsedResult.data || parsedResult.users || [];
        setParsedUsers(parsedArray);
        errors = parsedResult.errors || parsedResult.validationErrors || [];
        // store detailed errors for UI
        setValidationErrors(errors);
        // Use parsedArray for immediate checks to avoid state update race
        parsedResult = { ...parsedResult, __parsedArrayImmediate: parsedArray };
      }
    } else {
      // Parse Excel file with progress callback for gradual updates
      const res = await parseExcelFile(file, (progress) => {
        updateProgressSmoothly(progress);
      });
      parsedResult = res;
      const parsedArray = res.users || [];
      setParsedUsers(parsedArray);
      errors = res.errors || [];
      // store detailed errors for UI
      setValidationErrors(errors);
      parsedResult = { ...parsedResult, __parsedArrayImmediate: parsedArray };
    }

    return { parsedResult, errors };
  };

  // Helper function to get error message from different error formats
  const getErrorMessage = (err: any) => {
    if (!err) return '';
    if (typeof err === 'string') return err;
    if (typeof err === 'object') return (err.message ?? err.error ?? JSON.stringify(err));
    return String(err);
  };

  // Helper function to process validation errors
  const processValidationErrors = (errors: any[]): boolean => {
    if (!errors || errors.length === 0) {
      setUploadError(null);
      setValidationErrors([]);
      return false;
    }

    // store errors for UI display
    setValidationErrors(errors);

    // Prioritize email-related errors: if any exist, show the first one as the top error
    const emailErrors = errors.filter((e) => {
      const field = (e.field || '').toString().toLowerCase();
      const msg = getErrorMessage(e).toLowerCase();
      return field.includes('email') || msg.includes('email');
    });
    if (emailErrors.length > 0) {
      // Show a consolidated email-level message instead of per-row messages
      const consolidated = 'One or more email addresses are invalid or already exist.';
      // show after display completes to avoid interrupting progress animation
      setPendingUploadError(consolidated);
      setUploadProgress(100);
      setIsUploading(false);
      setUploadSucceeded(false);
      setCanSubmit(false);
      return true;
    }

    // Check if it's a file format error (missing headers)
    const formatErrors = errors.filter(
      (e) => getErrorMessage(e).includes("doesn't match the expected format")
    );

    // Check if there are mandatory field errors (missing data in rows)
    const mandatoryFieldErrors = errors.filter((e) => {
      const msg = getErrorMessage(e).toLowerCase();
      return msg.includes('is required') || msg.includes('required') || msg.includes('some mandatory fields are missing');
    });

    // Show format error message if headers are incorrect
    if (formatErrors.length > 0) {
      setUploadError("The contents in the file doesn't match the expected format.");
      // If there are format errors, prevent file upload - reset state
      setUploadProgress(0);
      setIsUploading(false);
      setUploadSucceeded(false);
      setCanSubmit(false);
      setUploadedFile(null);
      setParsedUsers([]);
      return true; // Exit early
    } else if (mandatoryFieldErrors.length > 0) {
      // Show mandatory field error message for missing data
      setUploadProgress(100); // Complete progress so it shows below progress bar
      setIsUploading(false);
      setUploadSucceeded(false);
      setCanSubmit(false);
      // Don't clear uploadedFile - keep it so error displays below progress bar
      setParsedUsers([]);
      setPendingUploadError("Some mandatory fields are missing. Please check and re-upload the file.");
      // validationErrors already set above
      return true; // Exit early
    } else {
      
      setUploadError(null);
      setIsUploading(false);
      setUploadProgress(100);
      setUploadSucceeded(false);
      setCanSubmit(false);
      setPendingUploadError(null);
      return true;
    }
  };

  // Helper function to finalize file upload state
  const finalizeFileUpload = (parsedResult: any, hadErrors: boolean) => {
    setUploadProgress(100);
    setIsUploading(false);
    setParseCompleted(true);
    setParseHasErrors(hadErrors);
    
    const immediateParsed = parsedResult?.__parsedArrayImmediate || [];
    // Only mark upload as successful if there were no validation errors and users exist
    if (!hadErrors && immediateParsed && immediateParsed.length > 0) {
      setUploadSucceeded(true);
      // setCanSubmit(true) will be called in onDisplayComplete when display progress reaches 100%
    } else {
      setUploadSucceeded(false);
      setCanSubmit(false);
    }

    if (!hadErrors) {
      setValidationErrors([]);
    }
    
    console.log(`Successfully parsed ${(parsedResult?.__parsedArrayImmediate || []).length} users from Excel file`);
  };

  const handleFileUpload = async (file: File) => {
    // Initialize state
    setUploadedFile(file);
    setUploadError(null);
    setUploadSucceeded(false);
    setParseCompleted(false);
    setParseHasErrors(false);
    setCanSubmit(false);
    setParsedUsers([]);
    setIsUploading(true);
    lastProgressRef.current = 0;
    setUploadProgress(0);

    // Validate file if it's for reporting structure
    if (!validateReportingStructureFile(file)) {
      return;
    }

    try {
      const { parsedResult, errors } = await parseFileWithHandler(file);

      // Process validation errors and exit early if needed
      if (processValidationErrors(errors)) {
        return;
      }

      // Finalize the upload state
      const hadErrors = !!(errors && errors.length > 0);
      finalizeFileUpload(parsedResult, hadErrors);
      
      if (errors.length > 0) {
        console.warn("Validation errors found:", errors);
      }
    } catch (error: any) {
      console.error("Error parsing Excel file:", error);
    setUploadError('Please fill in required details before uploading');

      setUploadProgress(0);
      setIsUploading(false);
      setUploadSucceeded(false);
      setParseCompleted(true);
      setParseHasErrors(true);
      setCanSubmit(false);
      setUploadedFile(null);
    }
  };

  const handleUploadError = (error: string | null) => {
    setUploadError(error);
    if (error) {
      setIsUploading(false);
      setUploadProgress(0);
      setCanSubmit(false);
    }
  };

  const handleRemoveFile = () => {
    setUploadedFile(null);
    setParsedUsers([]);
    setUploadProgress(0);
    setUploadError(null);
    setUploadSucceeded(false);
    setParseCompleted(false);
    setParseHasErrors(false);
    setCanSubmit(false);
    setValidationErrors([]);
  };

  // Helper function to perform save operation
  const performSave = async () => {
    console.log(`Submitting ${parsedUsers.length} users for bulk save...`);
    
    // If a custom save handler is provided (reporting structure), use that
    if (typeof saveHandler === 'function') {
      return await saveHandler(parsedUsers);
    } else {
      // Default: save bulk users
      return await saveBulkUsers(parsedUsers);
    }
  };

  // Helper function to handle successful save
  const handleSaveSuccess = (result: any) => {
    console.log(`✅ Successfully saved ${result.savedCount} users in bulk`);

    // Refresh appropriate data in Redux
    // @ts-ignore
    if (typeof saveHandler === 'function') {
      dispatch(fetchUserHierarchy({}));
    } else {
      dispatch(fetchUsers());
    }

    // Show success notification
    const message = `Bulk upload successful.All users have been added.`;
    setSuccessNotification({
      open: true,
      message: message,
    });

    // Reset and close panel after a short delay to show notification
    setTimeout(() => {
      setUploadedFile(null);
      setParsedUsers([]);
      setUploadProgress(0);
      setUploadError(null);
      setUploadSucceeded(false);
      setParseCompleted(false);
      setParseHasErrors(false);
      setCanSubmit(false);
      onClose();
    }, 500);
  };

  // Helper function to handle save failure
  const handleSaveFailure = (result: any) => {
    console.error("Bulk save failed:", result.errors);

    if (result.errors.length > 0) {
      // Check if there are mandatory field errors
      const mandatoryFieldErrors = result.errors.filter(
        (e) => {
          const err = String(e.error || '').toLowerCase();
          return err.includes('is required') || err.includes('required') || err.includes('some mandatory fields are missing');
        }
      );

      // Show generic message only for mandatory field errors
      if (mandatoryFieldErrors.length > 0) {
        setUploadError("Some mandatory fields are missing. Please check and re-upload the file.");
      } else {
        // If there are errors but no mandatory field errors, don't show any error message
        setUploadError(null);
      }
    } else {
      // No errors - don't show error message
      setUploadError(null);
    }
  };

  const handleSubmit = async () => {
    if (!uploadedFile || parsedUsers.length === 0) {
      // Don't show error message - validation should already be handled
      return;
    }

    // Block submit if there are any validation errors
    if (validationErrors && validationErrors.length > 0) {
      // Detailed errors are shown in the UI; do not proceed with submission
      return;
    }

    if (isSubmitting) {
      return; // Prevent multiple submissions
    }

    setIsSubmitting(true);
    setUploadError(null);

    try {
      const result = await performSave();

      // Check if bulk save was successful
      if (result.success && result.savedCount > 0) {
        handleSaveSuccess(result);
      } else {
        handleSaveFailure(result);
      }
    } catch (error: any) {
      console.error("Error saving users:", error);
      // Don't show error message for save errors - only show mandatory field errors
      setUploadError(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    setUploadedFile(null);
    setParsedUsers([]);
    setUploadProgress(0);
    setUploadError(null);
    setUploadSucceeded(false);
    setParseCompleted(false);
    setParseHasErrors(false);
    setCanSubmit(false);
    setValidationErrors([]);
    onClose();
  };

  const panelContent = (
    <Panel
      isOpen={isOpen}
      onClose={onClose}
      title="Bulk Upload"
      resetButtonLabel="Cancel"
      submitButtonLabel="Submit"
      showResetButton={true}
      showSubmitButton={true}
      submitButtonDisabled={!canSubmit || uploadProgress !== 100}
      onReset={handleCancel}
      onSubmit={handleSubmit}
      enableBlur={false}
      className="bulk-upload-panel"
    >
      <Step1DownloadTemplate onDownload={handleDownloadTemplate} />

        <Step2UploadFile
        onFileSelect={handleFileUpload}
        onRemoveFile={handleRemoveFile}
        onError={handleUploadError}
        uploadedFile={uploadedFile}
        uploadProgress={uploadProgress}
        uploadError={uploadError}
        // Notify parent when the child has fully displayed progress 100%
        onDisplayComplete={() => {
          // If child reports that the visual progress reached 100%, apply pending errors
          if (pendingUploadError) {
            setUploadError(pendingUploadError);
            setPendingUploadError(null);
            setUploadSucceeded(false);
            setParseHasErrors(true);
            setParseCompleted(true);
            setCanSubmit(false);
            return;
          }

          // If parsing succeeded earlier and there are no parse errors,
          // enable submit now that the visual progress is complete.
          if (uploadSucceeded && parseCompleted && !parseHasErrors && parsedUsers.length > 0) {
            setCanSubmit(true);
          }
        }}
        isUploading={isUploading}
      />
    </Panel>
  );

  // Ensure canSubmit cannot remain true while progress is below 100 (race safety)
  useEffect(() => {
    if (uploadProgress < 100 && canSubmit) {
      setCanSubmit(false);
    }
  }, [uploadProgress, canSubmit]);

  // DEBUG: log state changes to help diagnose premature enablement
  useEffect(() => {
    // eslint-disable-next-line no-console
    console.debug('BulkUploadPanel state:', {
      uploadProgress,
      uploadSucceeded,
      parseCompleted,
      parseHasErrors,
      parsedUsersCount: parsedUsers.length,
      isUploading,
      isSubmitting,
      uploadError,
      canSubmit,
    });
  }, [uploadProgress, uploadSucceeded, parseCompleted, parseHasErrors, parsedUsers.length, isUploading, isSubmitting, uploadError, canSubmit]);

  // Render panel at document body level to avoid parent blur affecting it
  return (
    <>
      {typeof document !== "undefined"
        ? createPortal(panelContent, document.body)
        : panelContent}

      {/* Success Notification */}
      <NotificationAlert
        open={successNotification.open}
        variant="success"
        message={successNotification.message}
        onClose={() => setSuccessNotification({ open: false, message: "" })}
        autoHideDuration={3000}
      />
    </>
  );
};

export default BulkUploadPanel;
