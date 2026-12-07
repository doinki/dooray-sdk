import { isRestResponseError } from '@dooray-sdk/client/lib';

import { RefError } from '../resolve/errors';
import { extractMessage } from '../utils/extract-message';
import { isNetworkError } from '../utils/is-network-error';
import { fromRestResponseError } from './rest';
import { RETRY_HINT } from './retry-hint';
import type { SurfaceError } from './surface';
import { DoorayError } from './surface';

export function toSurfaceError(error: unknown): SurfaceError {
  if (error instanceof DoorayError) {
    return {
      code: error.code,
      hint: error.hint,
      message: error.message,
    };
  }

  if (error instanceof RefError) {
    return {
      code: 'validation',
      hint:
        error.hint ??
        'Pass ref as a 19-digit id, a `<projectId>/<id>` pair, or a Dooray URL of the kind its description names; look up an unknown id with a list tool.',
      message: error.message,
    };
  }

  if (isRestResponseError(error)) {
    return fromRestResponseError(error);
  }

  if (isNetworkError(error)) {
    return {
      code: 'network',
      hint: RETRY_HINT,
      message: 'Communication with the Dooray API failed.',
    };
  }

  return {
    code: 'server',
    hint: `Check any input named in the error, such as a file path on the server host. ${RETRY_HINT}`,
    message: extractMessage(error) ?? 'An unexpected error occurred.',
  };
}
