export default function Spinner({ loading }: { loading: boolean }) {
  return (
    <>
      {loading && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50'>
          <div className='h-12 w-12 animate-spin rounded-full border-4 border-t-transparent border-white'></div>
        </div>
      )}
    </>
  );
}
