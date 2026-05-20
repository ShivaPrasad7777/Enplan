export function handleValidationApiResponse(response: any, successMessage: string, onSuccess: (msg: string) => void, onError: (msg: string) => void) {
  if (response?.success) {
    onSuccess(successMessage);
  } else {
    onError(response?.message ?? 'validation Failed');
  }
}

export function handleValidationApiError(error: any, onError: (msg: string) => void) {
  console.error('Validation API error:', error);
  onError('validation Failed');
}
