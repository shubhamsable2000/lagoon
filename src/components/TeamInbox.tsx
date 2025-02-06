
import { useState, useRef, useEffect } from 'react';
import { Paperclip, Send, Tag, Trash2, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface Message {
  id: string;
  sender_id: string;
  content: string;
  attachments?: { name: string; url: string }[];
  tagged_users?: string[];
  created_at: string;
  sender?: {
    name: string;
    email: string;
  };
}

export function TeamInbox() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [taggedUsers, setTaggedUsers] = useState<string[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    loadMessages();
    scrollToBottom();
  }, []);

  const loadMessages = async () => {
    try {
      const { data: messages, error } = await supabase
        .from('team_messages')
        .select(`
          *,
          sender:sender_id (
            id,
            email,
            raw_user_meta_data->name
          )
        `)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setMessages(messages || []);
    } catch (error) {
      console.error('Error loading messages:', error);
      toast({
        title: "Error",
        description: "Failed to load messages",
        variant: "destructive",
      });
    }
  };

  const handleFileUpload = async (files: File[]) => {
    const uploadedFiles = [];
    for (const file of files) {
      const fileName = `${Date.now()}-${file.name}`;
      const { data, error } = await supabase.storage
        .from('team-attachments')
        .upload(fileName, file);

      if (error) {
        toast({
          title: "Error",
          description: `Failed to upload ${file.name}`,
          variant: "destructive",
        });
        continue;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('team-attachments')
        .getPublicUrl(fileName);

      uploadedFiles.push({
        name: file.name,
        url: publicUrl
      });
    }
    return uploadedFiles;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() && selectedFiles.length === 0) return;

    setIsLoading(true);
    try {
      let attachments = [];
      if (selectedFiles.length > 0) {
        attachments = await handleFileUpload(selectedFiles);
      }

      const { error } = await supabase
        .from('team_messages')
        .insert({
          content: newMessage,
          tagged_users: taggedUsers,
          attachments
        });

      if (error) throw error;

      setNewMessage('');
      setTaggedUsers([]);
      setSelectedFiles([]);
      if (fileInputRef.current) fileInputRef.current.value = '';
      loadMessages();
      toast({
        title: "Success",
        description: "Message sent successfully",
      });
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setSelectedFiles(files);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div key={message.id} className="bg-black/40 rounded-lg p-4 space-y-2">
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <div className="bg-primary/20 text-primary w-full h-full flex items-center justify-center text-sm font-medium">
                  {message.sender?.name?.[0]?.toUpperCase() || 'U'}
                </div>
              </Avatar>
              <div className="flex-1">
                <h4 className="text-sm font-medium text-white">{message.sender?.name || 'Unknown User'}</h4>
                <p className="text-xs text-gray-400">{formatDate(message.created_at)}</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-gray-400 hover:text-white"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-white/90">{message.content}</p>
            {message.attachments && message.attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {message.attachments.map((file, index) => (
                  <a
                    key={index}
                    href={file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 bg-gray-800 rounded px-2 py-1 text-sm text-white/80 hover:bg-gray-700"
                  >
                    <Download className="h-4 w-4" />
                    {file.name}
                  </a>
                ))}
              </div>
            )}
            {message.tagged_users && message.tagged_users.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {message.tagged_users.map((userId, index) => (
                  <span
                    key={index}
                    className="bg-primary/20 text-primary rounded px-2 py-0.5 text-xs"
                  >
                    @{userId}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={handleSubmit} className="p-4 border-t border-gray-800">
        <div className="space-y-4">
          <Textarea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message..."
            className="min-h-[100px] bg-black/40 border-gray-700 text-white"
          />
          <div className="flex items-center gap-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              multiple
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => fileInputRef.current?.click()}
              className="h-9 w-9"
            >
              <Paperclip className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-9 w-9"
            >
              <Tag className="h-4 w-4" />
            </Button>
            <div className="flex-1">
              {selectedFiles.length > 0 && (
                <p className="text-sm text-gray-400">
                  {selectedFiles.length} file(s) selected
                </p>
              )}
            </div>
            <Button
              type="submit"
              disabled={isLoading || (!newMessage.trim() && selectedFiles.length === 0)}
              className="bg-primary hover:bg-primary/90"
            >
              <Send className="h-4 w-4 mr-2" />
              Send
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
