import React, { useState, useEffect } from "react";
import { PageHeader } from "../components/ui/PageHeader";
import { Button, Card, Input } from "../components/ui";
import { FormGroup } from "../components/ui/FormGroup";
import { Select } from "../components/ui/Select";
import { Save, Building2, FileText, Settings as SettingsIcon, ShieldCheck, Database } from "lucide-react";
import { SectionHeader } from "../components/ui/SectionHeader";
import { db, doc, onSnapshot, handleFirestoreError, OperationType } from "../firebase";
import { updateDocument, createDocument } from "../lib/firestore";

export default function Settings() {
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    firmName: "Embroidery Firm Ahmedabad",
    firmGstin: "24AAAAA0000A1Z5",
    firmAddress: "123, Textile Market, Ahmedabad, Gujarat - 380001",
    stateCode: "24",
    defaultGstRate: "12"
  });

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'settings', 'global'), (snap) => {
      if (snap.exists()) {
        setFormData(snap.data() as any);
      }
      setLoading(false);
    }, (err) => handleFirestoreError(err, OperationType.GET, 'settings/global'));
    return unsub;
  }, []);

  const handleSave = async () => {
    try {
      await updateDocument('settings', 'global', formData);
      alert("Settings saved successfully!");
    } catch (error) {
      // If document doesn't exist, create it
      try {
        await createDocument('settings', formData);
        alert("Settings created and saved successfully!");
      } catch (err) {
        console.error("Error saving settings:", err);
      }
    }
  };

  if (loading) {
    return <div className="p-8 text-center">Loading settings...</div>;
  }

  return (
    <div className="space-y-8">
      <PageHeader 
        title="Settings" 
        description="Configure your firm details, GST settings, and application preferences."
        action={
          <Button onClick={handleSave}>
            <Save size={20} className="mr-2" />
            Save Changes
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="p-8">
            <SectionHeader title="Firm Details" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <FormGroup label="Firm Name" className="md:col-span-2">
                <Input 
                  value={formData.firmName} 
                  onChange={(e) => setFormData({...formData, firmName: e.target.value})} 
                  placeholder="Enter your business name"
                />
              </FormGroup>
              <FormGroup label="GSTIN">
                <Input 
                  value={formData.firmGstin} 
                  onChange={(e) => setFormData({...formData, firmGstin: e.target.value})} 
                  placeholder="15-digit GSTIN"
                  className="uppercase font-mono"
                />
              </FormGroup>
              <FormGroup label="State Code (e.g., 24 for Gujarat)">
                <Input 
                  value={formData.stateCode} 
                  onChange={(e) => setFormData({...formData, stateCode: e.target.value})} 
                  placeholder="24"
                />
              </FormGroup>
              <FormGroup label="Firm Address" className="md:col-span-2">
                <Input 
                  value={formData.firmAddress} 
                  onChange={(e) => setFormData({...formData, firmAddress: e.target.value})} 
                  placeholder="Registered business address"
                />
              </FormGroup>
            </div>
          </Card>

          <Card className="p-8">
            <SectionHeader title="GST Configuration" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <FormGroup label="Default GST Rate (%)">
                <Select 
                  value={formData.defaultGstRate}
                  onChange={(e) => setFormData({...formData, defaultGstRate: e.target.value})}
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
          <Card className="p-8 bg-slate-50 border-slate-200">
            <SectionHeader title="System Info" />
            <div className="space-y-4 mt-6">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">App Version</span>
                <span className="font-bold text-slate-900">1.0.0</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Database Status</span>
                <span className="text-green-600 font-bold flex items-center gap-1">
                  <ShieldCheck size={14} /> Connected
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Last Backup</span>
                <span className="font-medium text-slate-900">Today, 02:00 AM</span>
              </div>
            </div>
            <Button variant="outline" className="w-full mt-8 bg-white">
              <Database size={18} className="mr-2" />
              Manual Backup
            </Button>
          </Card>

          <Card className="p-8 border-red-100 bg-red-50/30">
            <SectionHeader title="Danger Zone" />
            <p className="text-xs text-slate-500 mt-2 mb-6 leading-relaxed">
              These actions are irreversible. Please proceed with extreme caution.
            </p>
            <Button variant="danger" className="w-full">
              Reset All Data
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
