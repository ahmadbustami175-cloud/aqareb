// ميزات المنصة التي تتوفر فقط داخل صفحة المعاينة على claude.ai (قد تكون غير موجودة)
interface Window {
  claude?: {
    use?: (name: 'downloads') => Promise<{
      save: (req: { filename: string; data: Blob }) => Promise<{ status: 'saved' | 'delivered' }>
    } | null>
  }
}
