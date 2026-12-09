import { CombinedGraphQLErrors } from '@apollo/client';

interface GraphQLError {
  graphQLErrors?: Array<{ message: string }>;
  message?: string;
}

const NETWORK_ERROR_PATTERNS = [
  'failed to fetch',
  'network request failed',
  'networkerror',
  'load failed',
];

const isNetworkErrorMessage = (message: string): boolean =>
  NETWORK_ERROR_PATTERNS.some((pattern) =>
    message.toLowerCase().includes(pattern)
  );

export function translateGraphQLError(
  error: GraphQLError | unknown,
  defaultMessage: string
): string {
  const gqlError = error as GraphQLError;

  const errorMessage =
    [
      gqlError?.graphQLErrors?.[0]?.message,
      CombinedGraphQLErrors.is(error) ? error.errors[0]?.message : undefined,
      gqlError?.message,
    ].find((message) => message && !isNetworkErrorMessage(message)) ??
    defaultMessage;

  if (errorMessage.includes('Insufficient stock')) {
    const match = errorMessage.match(
      /Available: (\d+), requested increase: (\d+)/
    );
    if (match) {
      return `Stock insuficiente. Disponible: ${match[1]}, incremento solicitado: ${match[2]}.`;
    }
    return 'Stock insuficiente para completar la operación.';
  }

  return errorMessage;
}
