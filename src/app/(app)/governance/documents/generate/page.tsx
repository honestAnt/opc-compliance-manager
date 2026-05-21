import { DocumentGenerator } from "./_components/document-generator"

export default function GenerateDocumentPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-gray-900">生成法律文书</h1>
      <DocumentGenerator />
    </div>
  )
}
