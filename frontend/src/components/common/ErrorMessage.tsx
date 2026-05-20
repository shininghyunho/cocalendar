export function ErrorMessage({ message }: { message: string }) {
  return <div className="p-4 text-sm text-red-600 bg-red-50 rounded-lg">오류: {message}</div>;
}
