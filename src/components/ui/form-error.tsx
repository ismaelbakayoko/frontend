export function FormError({ message }: { message?: string }): JSX.Element | null {
  if (!message) {
    return null;
  }
  return <p className="mt-1 text-sm text-danger-600">{message}</p>;
}
