import React, { useState, useCallback } from "react";
import { 
  Plus, 
  Search, 
  FileUp, 
  Trash2, 
  Eye, 
  Download, 
  FileText,
  Clock,
  Layers,
  Maximize,
  AlertCircle
} from "lucide-react";
import { useCollection, createDocument, deleteDocument } from "../lib/firestore";
import { supabase } from "../lib/supabase";
import { Design, Customer } from "../types";
import { detectAndParse } from "../lib/embroidery-parser";
import { PageHeader, SearchInput, EmptyState, Modal, LoadingState, FormGroup, Label, Select } from "../components/ui";
import EmbroideryViewer from "../components/EmbroideryViewer";
import { useToast } from "../components/ui/Toast";

export default function Designs() {
  const { showToast } = useToast();
  const { data: designs, loading, error } = useCollection<Design>("designs", [{ type: 'orderBy', field: 'created_at', direction: 'desc' }]);
  const { data: customers } = useCollection<Customer>("customers");
  
  const [searchTerm, setSearchTerm] = useState("");
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedDesign, setSelectedDesign] = useState<Design | null>(null);
  const [isBucketReady, setIsBucketReady] = useState<boolean | null>(null);
  
  // Upload Form State
  const [uploading, setUploading] = useState(false);
  const [newDesign, setNewDesign] = useState({
    name: "",
    client_id: "",
    file: null as File | null,
    metadata: null as any
  });

  const filteredDesigns = designs.filter(d => 
    d.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Check bucket connectivity on load
  React.useEffect(() => {
    const checkBucket = async () => {
      try {
        const { error } = await supabase.storage.from('designs').list('', { limit: 1 });
        if (error) throw error;
        setIsBucketReady(true);
      } catch (err) {
        console.error("Storage bucket check failed:", err);
        setIsBucketReady(false);
      }
    };
    checkBucket();
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['dst', 'pes', 'exp', 'jef'].includes(file.name.toLowerCase().split('.').pop() || '')) {
      showToast("Selected file format is not supported for preview.", "error");
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      const metadata = detectAndParse(file.name, buffer);
      
      setNewDesign(prev => ({
        ...prev,
        file,
        name: prev.name || file.name.split('.')[0],
        metadata
      }));
      
      showToast("File parsed successfully!", "success");
    } catch (err) {
      console.error("Parsing error:", err);
      showToast("Could not parse file metadata, but you can still upload.", "error");
      setNewDesign(prev => ({ ...prev, file }));
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDesign.file) {
      showToast("Please select a file first.", "error");
      return;
    }

    setUploading(true);
    try {
      // 1. Upload to Supabase Storage
      const fileExt = newDesign.file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
      const filePath = `designs/${fileName}`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('designs')
        .upload(filePath, newDesign.file);

      if (uploadError) throw uploadError;

      // 2. Get Public URL
      const { data: { publicUrl } } = supabase.storage
        .from('designs')
        .getPublicUrl(filePath);

      // 3. Create Database Record
      await createDocument('designs', {
        name: newDesign.name,
        client_id: newDesign.client_id || null,
        file_url: publicUrl,
        stitch_count: newDesign.metadata?.stitchCount || 0,
        color_changes: newDesign.metadata?.colorChanges || 0,
        width_mm: newDesign.metadata?.width || 0,
        height_mm: newDesign.metadata?.height || 0,
        status: 'approved' // Auto-approve for now
      });

      showToast("Design uploaded successfully!", "success");
      setIsUploadModalOpen(false);
      setNewDesign({ name: "", client_id: "", file: null, metadata: null });
    } catch (err: any) {
      console.error("Upload error:", err);
      showToast(`Upload failed: ${err.message}`, "error");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string, fileUrl: string) => {
    if (!window.confirm("Are you sure you want to delete this design?")) return;

    try {
      // Delete from DB
      await deleteDocument('designs', id);
      
      // Attempt to delete from storage (extract path from URL)
      const pathMatch = fileUrl.match(/\/designs\/(.+)$/);
      if (pathMatch) {
         await supabase.storage.from('designs').remove([`designs/${pathMatch[1]}`]);
      }
      
      showToast("Design deleted.", "success");
    } catch (err) {
      console.error("Delete error:", err);
      showToast("Failed to delete records.", "error");
    }
  };

  if (loading) return <LoadingState />;

  return (
    <div className="space-y-6">
      {isBucketReady === false && (
        <div className="bg-red-50 border border-red-200 p-4 rounded-xl flex items-center gap-3 text-red-700">
          <AlertCircle size={20} />
          <div className="text-sm">
            <p className="font-bold">Storage Bucket Not Found</p>
            <p className="opacity-80">Please ensure you have created a public bucket named <code className="bg-red-100 px-1 rounded">designs</code> in your Supabase dashboard.</p>
          </div>
        </div>
      )}

      <PageHeader 
        title="Design Management" 
        description="Manage and preview your embroidery patterns"
        action={
          <button 
            onClick={() => setIsUploadModalOpen(true)}
            className="bg-[#2E4057] text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-[#1a2636] transition-colors"
          >
            <Plus size={20} />
            Add Design
          </button>
        }
      />

      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <SearchInput 
          placeholder="Search designs by name..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {filteredDesigns.length === 0 ? (
        <EmptyState 
          icon={FileText}
          title="No designs found" 
          description={searchTerm ? "Try a different search term" : "Upload your first embroidery design to get started."}
          action={!searchTerm ? (
            <button 
              onClick={() => setIsUploadModalOpen(true)}
              className="mt-4 text-[#2E4057] font-medium flex items-center gap-1 hover:underline"
            >
              <Plus size={18} /> Upload Now
            </button>
          ) : null}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredDesigns.map((design) => (
            <div 
              key={design.id} 
              className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden group hover:shadow-md transition-all duration-300"
            >
              <div className="aspect-square bg-slate-50 relative overflow-hidden flex items-center justify-center">
                 <div className="absolute inset-0 p-4">
                    <EmbroideryViewer 
                      fileUrl={design.file_url} 
                      isThumbnail={true}
                      className="w-full h-full border-none p-0 bg-transparent" 
                    />
                 </div>
                 <div className="z-10 bg-white/90 backdrop-blur-sm p-3 rounded-full shadow-lg scale-0 group-hover:scale-100 transition-transform duration-300">
                    <button 
                      onClick={() => {
                        setSelectedDesign(design);
                        setIsViewModalOpen(true);
                      }}
                      className="text-[#2E4057]"
                    >
                      <Eye size={24} />
                    </button>
                 </div>
              </div>
              
              <div className="p-4 border-t border-slate-100">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-slate-800 line-clamp-1">{design.name}</h3>
                    <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider mt-0.5">
                       {customers.find(c => c.id === design.client_id)?.name || 'Internal Design'}
                    </p>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => window.open(design.file_url)}
                      className="p-1.5 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-50"
                      title="Download File"
                    >
                      <Download size={16} />
                    </button>
                    <button 
                      onClick={() => handleDelete(design.id, design.file_url)}
                      className="p-1.5 text-slate-400 hover:text-red-500 rounded-md hover:bg-red-50"
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 text-[11px]">
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <Layers size={12} className="text-slate-400" />
                    <span>{design.stitch_count.toLocaleString()} stitches</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <Maximize size={12} className="text-slate-400" />
                    <span>{Math.round(design.width_mm)}x{Math.round(design.height_mm)} mm</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <Clock size={12} className="text-slate-400" />
                    <span>{new Date(design.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      <Modal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        title="Upload New Design"
      >
        <form onSubmit={handleUpload} className="space-y-4">
          <FormGroup label="Design Name">
            <input 
              type="text" 
              required
              placeholder="e.g. Flower Pattern A"
              className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#2E4057] outline-none"
              value={newDesign.name}
              onChange={(e) => setNewDesign({...newDesign, name: e.target.value})}
            />
          </FormGroup>

          <FormGroup label="Link to Customer (Optional)">
            <Select
              className="w-full"
              value={newDesign.client_id}
              onChange={(e) => setNewDesign({...newDesign, client_id: e.target.value})}
            >
              <option value="">No Customer (Internal)</option>
              {customers.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </FormGroup>

          <FormGroup label="Embroidery File (.DST / .PES / .EXP / .JEF)">
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center hover:border-slate-300 transition-colors relative">
               <input 
                 type="file" 
                 accept=".dst,.pes,.exp,.jef"
                 onChange={handleFileChange}
                 className="absolute inset-0 opacity-0 cursor-pointer"
               />
               <FileUp size={32} className="mx-auto text-slate-400 mb-2" />
               <p className="text-sm text-slate-500">
                 {newDesign.file ? (
                   <span className="font-semibold text-[#2E4057]">{newDesign.file.name}</span>
                 ) : (
                   "Click or drag file to upload"
                 )}
               </p>
               {newDesign.metadata && (
                 <p className="text-[10px] text-slate-400 mt-2">
                   Detected: {newDesign.metadata.stitchCount.toLocaleString()} stitches
                 </p>
               )}
            </div>
          </FormGroup>

          <div className="pt-4 flex gap-3">
            <button 
              type="button"
              onClick={() => setIsUploadModalOpen(false)}
              className="flex-1 px-4 py-2 border border-slate-200 text-slate-600 rounded-lg font-medium hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={uploading || !newDesign.file}
              className="flex-1 bg-[#2E4057] text-white px-4 py-2 rounded-lg font-medium hover:bg-[#1a2636] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {uploading ? "Uploading..." : "Save Design"}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title={selectedDesign?.name || "Design View"}
        size="xl"
      >
        {selectedDesign && (
          <div className="space-y-4">
             <div className="flex items-center justify-between px-1">
                <div className="flex gap-4">
                  <div className="text-center">
                    <p className="text-[10px] uppercase text-slate-400 font-bold tracking-tight">Stitches</p>
                    <p className="text-lg font-bold text-slate-700">{selectedDesign.stitch_count.toLocaleString()}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] uppercase text-slate-400 font-bold tracking-tight">Colors</p>
                    <p className="text-lg font-bold text-slate-700">{selectedDesign.color_changes}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] uppercase text-slate-400 font-bold tracking-tight">Dimensions</p>
                    <p className="text-lg font-bold text-slate-700">{Math.round(selectedDesign.width_mm)}x{Math.round(selectedDesign.height_mm)} mm</p>
                  </div>
                </div>
                <button 
                  onClick={() => window.open(selectedDesign.file_url)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-medium flex items-center gap-2 hover:bg-slate-200"
                >
                  <Download size={18} />
                  Download File
                </button>
             </div>
             
             <EmbroideryViewer 
               fileUrl={selectedDesign.file_url} 
               className="h-[500px] w-full"
             />
             
             <div className="bg-slate-50 p-4 rounded-lg flex items-center justify-between">
                <p className="text-sm text-slate-500 italic">
                  Created on {new Date(selectedDesign.created_at).toLocaleString()}
                </p>
                <div className="flex gap-2">
                   <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold uppercase tracking-wider">
                      {selectedDesign.status}
                   </span>
                </div>
             </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
