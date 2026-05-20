// ProcessGroupBoxVerificationHandler.ts - Verification handler to reduce complexity
import { nifiApiService } from '../../api/nifi/nifiApiService';

export interface VerificationHandlerContext {
  processorId: string;
  properties: Record<string, string>;
  setIsVerifying: (verifying: boolean) => void;
  setVerificationResult: (result: any) => void;
}

/**
 * Poll for verification results
 */
const pollVerificationResults = async (
  processorId: string,
  verificationRequestId: string,
  maxAttempts: number = 30,
  pollInterval: number = 1000
): Promise<any> => {
  let pollAttempts = 0;
  let verificationStatus: any = null;

  while (pollAttempts < maxAttempts) {
    await new Promise(resolve => setTimeout(resolve, pollInterval));
    
    try {
      verificationStatus = await nifiApiService.getProcessorVerificationRequest(
        processorId.trim(),
        verificationRequestId
      );

      console.log('[Verification] Poll attempt', pollAttempts + 1, 'Status:', verificationStatus);
      console.log('[Verification] Full verification status structure:', JSON.stringify(verificationStatus, null, 2));

      const request = verificationStatus?.request;
      if (request?.complete === true || request?.status === 'COMPLETE') {
        console.log('[Verification] Verification complete');
        break;
      }

      pollAttempts++;
    } catch (pollError: any) {
      console.error('[Verification] Error polling verification status:', pollError);
      if (pollError?.response?.status === 404) {
        throw new Error('Verification request not found');
      }
      pollAttempts++;
    }
  }

  return verificationStatus;
};

/**
 * Extract explanations from verification and analysis results
 */
const extractVerificationExplanations = (verificationStatus: any, analysisResponse: any): string[] => {
  const explanations: string[] = [];
  const request = verificationStatus?.request;
  const results = request?.results ?? request?.validationResults ?? [];

  // Parse verification results
  if (results && Array.isArray(results)) {
    results.forEach((result: any) => {
      if (result?.explanation) {
        explanations.push(result.explanation);
      }
      if (result?.outcome === 'INVALID' && result?.explanation) {
        explanations.push(result.explanation);
      }
      if (result?.result?.explanation) {
        explanations.push(result.result.explanation);
      }
    });
  }

  if (request?.result?.explanation) {
    explanations.push(request.result.explanation);
  }

  // Parse analysis results
  const analysisResults = analysisResponse?.results ?? analysisResponse?.configurationAnalysis?.results ?? [];
  if (analysisResults && Array.isArray(analysisResults)) {
    analysisResults.forEach((result: any) => {
      if (result?.explanation) {
        explanations.push(result.explanation);
      }
      if (result?.result?.explanation) {
        explanations.push(result.result.explanation);
      }
    });
  }

  if (analysisResponse?.explanation) {
    explanations.push(analysisResponse.explanation);
  }

  return explanations;
};

/**
 * Clean up verification request
 */
const cleanupVerificationRequest = async (
  processorId: string,
  verificationRequestId: string | null
) => {
  if (!verificationRequestId) return;
  
  try {
    await nifiApiService.deleteProcessorVerificationRequest(processorId.trim(), verificationRequestId);
    console.log('[Verification] Verification request deleted');
  } catch (deleteError: any) {
    console.warn('[Verification] Failed to delete verification request:', deleteError);
  }
};

/**
 * Filter out empty string values from properties
 * NiFi API expects properties to be omitted if they don't have values, not sent as empty strings
 */
const filterEmptyProperties = (properties: Record<string, string>): Record<string, string> => {
  const filtered: Record<string, string> = {};
  Object.keys(properties).forEach(key => {
    const value = properties[key];
    // Only include properties that have non-empty values
    if (value !== '' && value !== null && value !== undefined) {
      filtered[key] = value;
    }
  });
  return filtered;
};

/**
 * Handle verification for processor
 */
export const handleProcessorVerification = async (context: VerificationHandlerContext) => {
  context.setIsVerifying(true);
  context.setVerificationResult(null);

  let verificationRequestId: string | null = null;

  try {
    console.log('[Verification] Starting verification for processor:', context.processorId);
    console.log('[Verification] Properties to verify (before filtering):', context.properties);

    // Filter out empty properties to match NiFi's behavior
    const filteredProperties = filterEmptyProperties(context.properties);
    console.log('[Verification] Properties to verify (after filtering):', filteredProperties);

    // Call both APIs in parallel
    const [analysisResponse, verificationResponse] = await Promise.all([
      nifiApiService.analyzeProcessorConfig(context.processorId.trim(), filteredProperties),
      nifiApiService.createProcessorVerificationRequest(context.processorId.trim(), filteredProperties, {})
    ]);

    console.log('[Verification] Analysis response:', analysisResponse);
    console.log('[Verification] Verification response:', verificationResponse);

    // Extract verification request ID
    verificationRequestId = verificationResponse?.request?.requestId ?? 
                           verificationResponse?.requestId ??
                           null;

    if (!verificationRequestId) {
      throw new Error('Verification request ID not found in response');
    }

    console.log('[Verification] Verification request ID:', verificationRequestId);

    // Poll for verification results
    const verificationStatus = await pollVerificationResults(
      context.processorId,
      verificationRequestId
    );

    // Extract validation results
    const explanations = extractVerificationExplanations(verificationStatus, analysisResponse);
    const request = verificationStatus?.request;
    const results = request?.results ?? request?.validationResults ?? [];
    const analysisResults = analysisResponse?.results ?? analysisResponse?.configurationAnalysis?.results ?? [];

    console.log('[Verification] Extracted explanations:', explanations);
    console.log('[Verification] Full verification result structure:', {
      verificationStatus,
      analysisResponse,
      explanationsCount: explanations.length
    });

    context.setVerificationResult({
      analysis: analysisResponse,
      verification: verificationStatus ?? verificationResponse,
      explanations: explanations,
      results: results ?? analysisResults,
      timestamp: new Date().toISOString()
    });

    // Clean up: Delete the verification request
    await cleanupVerificationRequest(context.processorId, verificationRequestId);
  } catch (error: any) {
    console.error('[Verification] Failed to verify processor:', error);
    context.setVerificationResult({
      error: error?.message ?? 'Verification failed',
      timestamp: new Date().toISOString()
    });

    // Clean up on error
    await cleanupVerificationRequest(context.processorId, verificationRequestId);
  } finally {
    context.setIsVerifying(false);
  }
};

