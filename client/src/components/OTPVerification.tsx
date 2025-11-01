import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy, CheckCircle, Camera } from "lucide-react";
import { useState } from "react";

interface OTPVerificationProps {
  otp: string;
  qrCodeUrl?: string;
  onVerify?: () => void;
}

export function OTPVerification({ otp, qrCodeUrl, onVerify }: OTPVerificationProps) {
  const [copied, setCopied] = useState(false);
  const [photoUploaded, setPhotoUploaded] = useState(false);
  
  const handleCopy = () => {
    navigator.clipboard.writeText(otp);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    console.log("OTP copied");
  };
  
  const handlePhotoUpload = () => {
    setPhotoUploaded(true);
    console.log("Photo uploaded");
  };
  
  const handleVerify = () => {
    console.log("Verifying handover");
    onVerify?.();
  };
  
  return (
    <Card className="p-6 max-w-md mx-auto" data-testid="card-otp-verification">
      <h3 className="text-lg font-semibold mb-4 text-center">Verification Code</h3>
      
      <div className="space-y-6">
        {qrCodeUrl && (
          <div className="flex justify-center">
            <div className="w-64 h-64 bg-muted rounded-md flex items-center justify-center">
              <div className="text-center text-muted-foreground text-sm">
                QR Code
                <div className="mt-2 text-xs">Scan to verify</div>
              </div>
            </div>
          </div>
        )}
        
        <div className="text-center">
          <div className="text-sm text-muted-foreground mb-2">Or use this code:</div>
          <div className="flex items-center justify-center gap-2 mb-2">
            <div 
              className="text-3xl font-mono font-bold tracking-wider bg-muted px-6 py-3 rounded-md border-2 border-border"
              data-testid="text-otp"
            >
              {otp}
            </div>
            <Button size="icon" variant="outline" onClick={handleCopy} data-testid="button-copy-otp">
              {copied ? <CheckCircle className="w-5 h-5 text-primary" /> : <Copy className="w-5 h-5" />}
            </Button>
          </div>
          {copied && <div className="text-xs text-primary">Copied!</div>}
        </div>
        
        <div className="border-t pt-4">
          <div className="text-sm font-medium mb-2">Proof of Delivery (Optional)</div>
          <Button 
            variant="outline" 
            className="w-full gap-2"
            onClick={handlePhotoUpload}
            data-testid="button-upload-photo"
          >
            <Camera className="w-4 h-4" />
            {photoUploaded ? "Photo Uploaded ✓" : "Upload Photo"}
          </Button>
        </div>
        
        <Button 
          className="w-full" 
          size="lg"
          onClick={handleVerify}
          disabled={!photoUploaded}
          data-testid="button-verify-handover"
        >
          Verify Handover
        </Button>
      </div>
    </Card>
  );
}
