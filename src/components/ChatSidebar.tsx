import { MessageSquarePlus, Library, ExternalLink, LogOut, Settings, ChevronDown, FileText } from "lucide-react";
import { Button } from "./ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from "./ui/sidebar";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Avatar } from "./ui/avatar";
import { WaitlistModal } from "./WaitlistModal";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./ui/collapsible";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { toast } from "./ui/use-toast";

interface SavedChat {
  conversation_title: string;
  conversation_id: string;
}

interface PdfDocument {
  id: string;
  title: string;
}

export function ChatSidebar({ 
  onNewChat, 
  onChatSelect,
  onViewChange 
}: { 
  onNewChat: () => void;
  onChatSelect: (conversationId: string) => void;
  onViewChange: (view: 'chat' | 'documents') => void;
}) {
  const [savedChats, setSavedChats] = useState<SavedChat[]>([]);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [isWaitlistModalOpen, setIsWaitlistModalOpen] = useState(false);
  const [isLibraryOpen, setIsLibraryOpen] = useState(true);
  const [isDocumentsOpen, setIsDocumentsOpen] = useState(true);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [pdfDocuments, setPdfDocuments] = useState<PdfDocument[]>([]);
  const [uploadingFile, setUploadingFile] = useState(false);

  useEffect(() => {
    loadSavedChats();
    loadUserProfile();
    loadPdfDocuments();
  }, []);

  const loadPdfDocuments = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { data: documents, error } = await supabase
        .from('pdf_documents')
        .select('id, title')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPdfDocuments(documents || []);
    } catch (error) {
      console.error('Error loading PDF documents:', error);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.includes('pdf')) {
      toast({
        title: "Invalid file type",
        description: "Please upload a PDF file",
        variant: "destructive",
      });
      return;
    }

    setUploadingFile(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('No session');

      // Upload file to storage
      const fileName = `${crypto.randomUUID()}.pdf`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('pdfs')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // Save document metadata
      const { error: insertError } = await supabase
        .from('pdf_documents')
        .insert({
          title: file.name,
          file_path: fileName,
          user_id: session.user.id
        });

      if (insertError) throw insertError;

      toast({
        title: "Success",
        description: "Document uploaded successfully",
      });

      setIsUploadDialogOpen(false);
      loadPdfDocuments();
    } catch (error) {
      console.error('Error uploading document:', error);
      toast({
        title: "Error",
        description: "Failed to upload document",
        variant: "destructive",
      });
    } finally {
      setUploadingFile(false);
    }
  };

  const loadUserProfile = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .single();

    if (profile) {
      setUserProfile(profile);
    }
  };

  const loadSavedChats = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { data: chats, error } = await supabase
        .from('chat_messages')
        .select('conversation_id, message, is_user_message')
        .eq('user_id', session.user.id)
        .eq('is_user_message', true)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error loading chats:', error);
        return;
      }

      const uniqueChats = Array.from(
        new Map(
          chats?.map(chat => [chat.conversation_id, {
            conversation_id: chat.conversation_id,
            conversation_title: chat.message?.length > 30 
              ? chat.message.substring(0, 30) + '...'
              : chat.message
          }])
        ).values()
      );

      setSavedChats(uniqueChats?.slice(0, 5) || []);
    } catch (error) {
      console.error('Error loading saved chats:', error);
    }
  };

  return (
    <>
      <Sidebar className="w-72 border-r border-chat-accent/10 bg-black text-chat-foreground mt-16">
        <SidebarHeader className="p-4">
          <Button
            variant="ghost"
            onClick={onNewChat}
            className="glass-morphism w-full justify-start gap-2 rounded-lg px-4 py-4 text-chat-foreground hover:bg-chat-accent/20 hover:text-chat-primary transition-colors"
          >
            <MessageSquarePlus className="h-4 w-4" />
            <span className="text-sm font-medium">New Chat</span>
          </Button>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <div className="space-y-4">
              <Button
                variant="ghost"
                className="w-full justify-start gap-2 px-4 py-2 text-sm font-medium text-chat-foreground hover:bg-chat-accent/20 hover:text-chat-primary transition-colors"
                onClick={() => onViewChange('documents')}
              >
                <FileText className="h-4 w-4" />
                AI Documents
              </Button>

              <Collapsible
                open={isLibraryOpen}
                onOpenChange={setIsLibraryOpen}
                className="w-full"
              >
                <CollapsibleTrigger asChild>
                  <SidebarMenuButton
                    className="w-full justify-between px-4 py-2 text-sm font-normal text-chat-foreground hover:bg-chat-accent/10 hover:text-chat-primary transition-colors mb-2"
                  >
                    <div className="flex items-center gap-3">
                      <Library className="h-4 w-4" />
                      <span>Library</span>
                    </div>
                    <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isLibraryOpen ? 'transform rotate-180' : ''}`} />
                  </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-1 px-4">
                  {savedChats.map((chat) => (
                    <Button
                      key={chat.conversation_id}
                      variant="ghost"
                      onClick={() => onChatSelect(chat.conversation_id)}
                      className="w-full justify-start px-4 py-2 text-sm font-normal text-chat-foreground/80 hover:bg-chat-accent/10 hover:text-chat-primary transition-colors"
                    >
                      {chat.conversation_title || 'New Chat'}
                    </Button>
                  ))}
                </CollapsibleContent>
              </Collapsible>

              <Collapsible
                open={isDocumentsOpen}
                onOpenChange={setIsDocumentsOpen}
                className="w-full"
              >
                <CollapsibleTrigger asChild>
                  <SidebarMenuButton
                    className="w-full justify-between px-4 py-2 text-sm font-normal text-chat-foreground hover:bg-chat-accent/10 hover:text-chat-primary transition-colors mb-2"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="h-4 w-4" />
                      <span>AI Documents</span>
                    </div>
                    <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isDocumentsOpen ? 'transform rotate-180' : ''}`} />
                  </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-2 px-4">
                  <Button
                    variant="outline"
                    className="w-full justify-start gap-2 text-sm hover:bg-chat-accent/10"
                    onClick={() => setIsUploadDialogOpen(true)}
                  >
                    <MessageSquarePlus className="h-4 w-4" />
                    Upload Document
                  </Button>
                  {pdfDocuments.map((doc) => (
                    <Button
                      key={doc.id}
                      variant="ghost"
                      className="w-full justify-start px-4 py-2 text-sm font-normal text-chat-foreground/80 hover:bg-chat-accent/10 hover:text-chat-primary transition-colors"
                    >
                      {doc.title}
                    </Button>
                  ))}
                </CollapsibleContent>
              </Collapsible>
            </div>
          </SidebarMenu>
        </SidebarContent>
        <div className="flex-1" />
        <SidebarFooter className="p-4 space-y-4">
          <div className="space-y-4 pb-4 border-b border-chat-accent/10">
            <div className="space-y-2 bg-gradient-to-r from-[#9b87f5]/10 via-[#7E69AB]/10 to-[#6E59A5]/10 p-4 rounded-lg neo-blur hover:bg-black/40 transition-colors">
              <h3 className="text-lg font-semibold text-transparent bg-clip-text bg-gradient-to-r from-[#9b87f5] via-[#7E69AB] to-[#6E59A5] animate-glow">Try Pro</h3>
              <p className="text-sm text-gray-300 leading-relaxed">
                Free Consultation, Advanced Search, 5x Limits & More in Lagoon Pro!
              </p>
            </div>
            <Button
              variant="ghost"
              className="w-full justify-between items-center neo-blur hover:bg-chat-accent/20 bg-gradient-to-r from-[#9b87f5]/5 to-[#6E59A5]/5 hover:from-[#9b87f5]/10 hover:to-[#6E59A5]/10 transition-all duration-300"
              onClick={() => setIsWaitlistModalOpen(true)}
            >
              <span className="text-sm font-medium text-transparent bg-clip-text bg-gradient-to-r from-[#9b87f5] to-[#6E59A5]">Join the waitlist</span>
              <ExternalLink className="h-4 w-4 text-[#7E69AB]" />
            </Button>
          </div>
          {userProfile && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8">
                  <div className="bg-chat-primary/20 text-chat-primary w-full h-full flex items-center justify-center text-sm font-medium">
                    {userProfile.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                </Avatar>
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-chat-foreground">
                    {userProfile.name}
                  </span>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="hover:bg-chat-accent/10"
                onClick={() => window.location.href = '/'}
              >
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          )}
        </SidebarFooter>
      </Sidebar>

      <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
        <DialogContent className="sm:max-w-[425px] bg-black text-white">
          <DialogHeader>
            <DialogTitle>Upload Document</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid w-full items-center gap-1.5">
              <Label htmlFor="pdf">PDF Document</Label>
              <Input
                id="pdf"
                type="file"
                accept=".pdf"
                disabled={uploadingFile}
                onChange={handleFileUpload}
                className="bg-chat-accent/10 border-chat-accent/20 text-chat-foreground cursor-pointer"
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <WaitlistModal 
        open={isWaitlistModalOpen} 
        onOpenChange={setIsWaitlistModalOpen}
      />
    </>
  );
}
