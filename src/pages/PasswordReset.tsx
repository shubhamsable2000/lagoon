import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { PasswordResetForm } from "@/components/PasswordResetForm";

const PasswordReset = () => {
  return (
    <div className="min-h-screen bg-chat-background text-chat-foreground">
      <AppHeader showLogout={false} />
      <div className="flex flex-col items-center justify-center min-h-screen p-4 pt-16 pb-20">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold tracking-tight text-chat-primary animate-slide-up">
              Reset Your Password
            </h1>
            <p className="mt-2 text-sm text-gray-400">
              Enter your new password below
            </p>
          </div>

          <div className="mt-8">
            <PasswordResetForm />
          </div>
        </div>
      </div>
      <AppFooter />
    </div>
  );
};

export default PasswordReset;