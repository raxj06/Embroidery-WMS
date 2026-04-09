import React, { useState, useEffect } from "react";
import { PageHeader } from "../components/ui/PageHeader";
import { Button, Card, Input } from "../components/ui";
import { FormGroup } from "../components/ui/FormGroup";
import { Select } from "../components/ui/Select";
import { Save, Building2, FileText, Settings as SettingsIcon, ShieldCheck, Database, Upload, X, ImageIcon } from "lucide-react";
import { SectionHeader } from "../components/ui/SectionHeader";
import { updateDocument, createDocument, getSingleton } from "../lib/firestore";
import { useAuth } from "../lib/auth";
import { uploadFile, deleteFileFromUrl } from "../lib/supabase-storage";
import { Label } from "../components/ui/Label";

export default function Settings() {
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [formData, setFormData] = useState({
    firm_name: "Embroidery Firm Ahmedabad",
    firm_gstin: "24AAAAA0000A1Z5",
    firm_address: "123, Textile Market, Ahmedabad, Gujarat - 380001",
    firm_phone: "",
    firm_email: "",
    firm_license: "",
    firm_logo_url: "",
    bank_name: "",
    account_no: "",
    ifsc_code: "",
    upi_id: "",
    state_code: "24",
    default_gst_rate: "12"
  });
  const [settingsId, setSettingsId] = useState<string | null>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await getSingleton('settings');
        if (data) {
          setFormData(data as any);
          setSettingsId(data.id);
        }
      } catch (err) {
        console.error("Error fetching settings:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async () => {
    try {
      if (settingsId) {
        await updateDocument('settings', settingsId, formData);
        alert("Settings saved successfully!");
      } else {
        const result = await createDocument('settings', formData);
        setSettingsId(result.id);
        alert("Settings created and saved successfully!");
      }
    } catch (err: any) {
      console.error("Error saving settings:", err);
      alert(`Error saving settings: ${err.message}`);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Optional: Size check (2MB)
    if (file.size > 2 * 1024 * 1024) {
      alert("Logo size should be less than 2MB");
      return;
    }

    setIsUploading(true);
    try {
      // Delete old logo if it exists and is from our storage
      if (formData.firm_logo_url) {
        await deleteFileFromUrl('logos', formData.firm_logo_url);
      }

      const publicUrl = await uploadFile('logos', file, 'brand');
      setFormData(prev => ({ ...prev, firm_logo_url: publicUrl }));
      
      // Auto-save the URL to settings if we have an ID
      if (settingsId) {
        await updateDocument('settings', settingsId, { ...formData, firm_logo_url: publicUrl });
      }
    } catch (err: any) {
      console.error("Logo upload error:", err);
      alert(`Failed to upload logo: ${err.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveLogo = async () => {
    if (!window.confirm("Are you sure you want to remove the logo?")) return;
    
    try {
      if (formData.firm_logo_url) {
        await deleteFileFromUrl('logos', formData.firm_logo_url);
      }
      const updatedData = { ...formData, firm_logo_url: "" };
      setFormData(updatedData);
      if (settingsId) {
        await updateDocument('settings', settingsId, updatedData);
      }
    } catch (err) {
      console.error("Error removing logo:", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#2E4057] border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 text-sm font-medium">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <PageHeader 
        title="Settings" 
        description="Configure your firm details, GST settings, and application preferences."
        action={
          <Button onClick={handleSave} className="shadow-md hover:shadow-lg transition-all">
            <Save size={20} className="mr-2" />
            Save Changes
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="p-8 border-none shadow-sm ring-1 ring-slate-200">
            <SectionHeader title="Firm Details" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <FormGroup label="Firm Name" className="md:col-span-2">
                <Input 
                  value={formData.firm_name} 
                  onChange={(e) => setFormData({...formData, firm_name: e.target.value})} 
                  placeholder="Enter your business name"
                />
              </FormGroup>
              <FormGroup label="GSTIN">
                <Input 
                  value={formData.firm_gstin} 
                  onChange={(e) => setFormData({...formData, firm_gstin: e.target.value})} 
                  placeholder="15-digit GSTIN"
                  className="uppercase font-mono"
                />
              </FormGroup>
              <FormGroup label="State Code (e.g., 24 for Gujarat)">
                <Input 
                  value={formData.state_code} 
                  onChange={(e) => setFormData({...formData, state_code: e.target.value})} 
                  placeholder="24"
                />
              </FormGroup>
              <FormGroup label="Phone Number">
                <Input 
                  value={formData.firm_phone} 
                  onChange={(e) => setFormData({...formData, firm_phone: e.target.value})} 
                  placeholder="+91 00000 00000"
                />
              </FormGroup>
              <FormGroup label="Contact Email">
                <Input 
                  value={formData.firm_email} 
                  onChange={(e) => setFormData({...formData, firm_email: e.target.value})} 
                  placeholder="business@example.com"
                />
              </FormGroup>
              <FormGroup label="Firm License / PAN">
                <Input 
                  value={formData.firm_license} 
                  onChange={(e) => setFormData({...formData, firm_license: e.target.value})} 
                  placeholder="Optional License Number"
                />
              </FormGroup>
              <div className="md:col-span-2 space-y-4">
                <Label>Firm Logo</Label>
                <div className="flex flex-col sm:flex-row items-center gap-6 p-6 bg-slate-50 rounded-2xl border border-slate-100 ring-4 ring-white shadow-sm">
                  <div className="relative group">
                    <div className="w-24 h-24 rounded-2xl bg-white border border-slate-200 overflow-hidden flex items-center justify-center shadow-inner ring-4 ring-white">
                      {formData.firm_logo_url ? (
                        <img 
                          src={formData.firm_logo_url} 
                          alt="Firm Logo" 
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <div className="text-slate-300 flex flex-col items-center gap-1">
                          <Building2 size={32} />
                          <span className="text-[10px] font-bold uppercase tracking-wider">No Logo</span>
                        </div>
                      )}
                    </div>
                    {formData.firm_logo_url && (
                      <button 
                        onClick={handleRemoveLogo}
                        className="absolute -top-2 -right-2 p-1.5 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600 transition-all opacity-0 group-hover:opacity-100"
                        title="Remove Logo"
                      >
                        <X size={12} strokeWidth={3} />
                      </button>
                    )}
                  </div>
                  
                  <div className="flex-1 space-y-2 text-center sm:text-left">
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="relative">
                        <input 
                          type="file" 
                          accept="image/*"
                          onChange={handleLogoUpload}
                          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                          id="logo-upload"
                          disabled={isUploading}
                        />
                        <Button 
                          variant="secondary" 
                          className="bg-white border-slate-200 hover:bg-white hover:border-[#2E4057] hover:text-[#2E4057] shadow-sm pointer-events-none"
                          disabled={isUploading}
                        >
                          <Upload size={18} className="mr-2" />
                          {isUploading ? "Uploading..." : "Upload Logo"}
                        </Button>
                      </div>
                      {formData.firm_logo_url && (
                        <span className="text-[11px] text-green-600 font-bold bg-green-50 px-2 py-1 rounded-full border border-green-100 flex items-center gap-1">
                          <ShieldCheck size={12} /> Active
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 font-medium">
                      Recommended: Square logo, PNG or SVG, max 2MB.
                    </p>
                  </div>
                </div>
              </div>
              <FormGroup label="Firm Address" className="md:col-span-2">
                <Input 
                  value={formData.firm_address} 
                  onChange={(e) => setFormData({...formData, firm_address: e.target.value})} 
                  placeholder="Registered business address"
                />
              </FormGroup>
            </div>
          </Card>

          <Card className="p-8 border-none shadow-sm ring-1 ring-slate-200">
            <SectionHeader title="Bank Details (for Invoice)" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <FormGroup label="Bank Name">
                <Input 
                  value={formData.bank_name} 
                  onChange={(e) => setFormData({...formData, bank_name: e.target.value})} 
                  placeholder="e.g. HDFC Bank"
                />
              </FormGroup>
              <FormGroup label="Account Number">
                <Input 
                  value={formData.account_no} 
                  onChange={(e) => setFormData({...formData, account_no: e.target.value})} 
                  placeholder="000000000000"
                />
              </FormGroup>
              <FormGroup label="IFSC Code">
                <Input 
                  value={formData.ifsc_code} 
                  onChange={(e) => setFormData({...formData, ifsc_code: e.target.value})} 
                  placeholder="HDFC0000000"
                  className="uppercase font-mono"
                />
              </FormGroup>
              <FormGroup label="UPI ID (for QR Code)">
                <Input 
                  value={formData.upi_id} 
                  onChange={(e) => setFormData({...formData, upi_id: e.target.value})} 
                  placeholder="name@upi"
                />
              </FormGroup>
            </div>
          </Card>

          <Card className="p-8 border-none shadow-sm ring-1 ring-slate-200">
            <SectionHeader title="GST Configuration" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <FormGroup label="Default GST Rate (%)">
                <Select 
                  value={formData.default_gst_rate}
                  onChange={(e) => setFormData({...formData, default_gst_rate: e.target.value})}
                  options={[
                    { label: "5%", value: "5" },
                    { label: "12%", value: "12" },
                    { label: "18%", value: "18" },
                  ]}
                />
              </FormGroup>
              <FormGroup label="GST Toggle Default">
                <Select 
                  options={[
                    { label: "Always ON", value: "on" },
                    { label: "Always OFF", value: "off" },
                  ]}
                />
              </FormGroup>
            </div>
          </Card>
        </div>

        <div className="space-y-8">
          <Card className="p-8 bg-slate-50 border-none shadow-sm ring-1 ring-slate-200">
            <SectionHeader title="System Info" />
            <div className="space-y-4 mt-6">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">App Version</span>
                <span className="font-bold text-slate-900">1.0.0</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Database Status</span>
                <span className="text-green-600 font-bold flex items-center gap-1">
                  <ShieldCheck size={14} /> Connected (Supabase)
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Last Sync</span>
                <span className="font-medium text-slate-900">Live</span>
              </div>
            </div>
            <Button variant="outline" className="w-full mt-8 bg-white border-slate-200 hover:bg-slate-100 shadow-sm transition-all">
              <Database size={18} className="mr-2" />
              Check Connection
            </Button>
          </Card>

          <Card className="p-8 bg-red-50/30 border-none shadow-sm ring-1 ring-red-100">
            <SectionHeader title="Danger Zone" />
            <p className="text-xs text-slate-500 mt-2 mb-6 leading-relaxed">
              These actions are irreversible. Please proceed with extreme caution.
            </p>
            <Button variant="danger" className="w-full shadow-sm hover:shadow-md transition-all">
              Reset All Data
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
