import { OTPVerification } from '../OTPVerification';

export default function OTPVerificationExample() {
  return (
    <OTPVerification 
      otp="ABC-123" 
      qrCodeUrl="/qr-placeholder" 
      onVerify={() => console.log("Verified!")}
    />
  );
}
