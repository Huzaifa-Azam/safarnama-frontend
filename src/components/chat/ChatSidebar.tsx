// src/components/chat/ChatSidebar.tsx
import { useEffect, useState } from 'react';
import { useChatStore } from '@/store/chatStore';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  SquarePen,
  Trash2,
  MessageSquare,
  X,
  MoreHorizontal,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

interface ChatSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ChatSidebar({ isOpen, onClose }: ChatSidebarProps) {
  const { chats, currentChatId, fetchChats, createChat, deleteChat, setCurrentChat } = useChatStore();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    fetchChats();
  }, [fetchChats]);

  const handleNewChat = async () => {
    await createChat('New Chat');
    onClose();
  };

  const handleDeleteChat = async (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeletingId(chatId);
    await deleteChat(chatId);
    setDeletingId(null);
  };

  const handleSelectChat = async (chatId: string) => {
    await setCurrentChat(chatId);
    onClose();
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          "fixed top-14 left-0 h-[calc(100vh-3.5rem)] w-64 z-30 transition-transform duration-300",
          "bg-muted/60 border-r border-border/60",
          "lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex flex-col h-full">

          {/* Header */}
          <div className="flex items-center justify-between px-3 py-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-1">
              Conversations
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={handleNewChat}
                title="New chat"
                className="h-7 w-7 flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
              >
                <SquarePen className="w-4 h-4" />
              </button>
              <button
                onClick={onClose}
                className="h-7 w-7 flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors lg:hidden"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Chat list */}
          <ScrollArea className="flex-1 px-2">
            {chats.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <MessageSquare className="w-8 h-8 mb-3 text-muted-foreground/30" />
                <p className="text-xs text-muted-foreground">No conversations yet</p>
                <button
                  onClick={handleNewChat}
                  className="mt-3 text-xs text-primary hover:underline"
                >
                  Start a new chat
                </button>
              </div>
            ) : (
              <div className="space-y-0.5 pb-4">
                {chats.map((chat) => {
                  const isActive = currentChatId === chat.id;
                  return (
                    <div
                      key={chat.id}
                      className={cn(
                        "group relative flex items-center gap-2 px-2 py-2 rounded-lg cursor-pointer transition-colors",
                        isActive
                          ? "bg-background shadow-sm text-foreground"
                          : "text-foreground/70 hover:bg-background/60 hover:text-foreground"
                      )}
                      onClick={() => handleSelectChat(chat.id)}
                    >
                      <div className="flex-1 min-w-0">
                        <p className={cn(
                          "text-sm truncate",
                          isActive ? "font-medium" : "font-normal"
                        )}>
                          {chat.title}
                        </p>
                        <p className="text-xs text-muted-foreground truncate mt-0.5">
                          {new Date(chat.updated_at).toLocaleDateString(undefined, {
                            month: 'short', day: 'numeric'
                          })}
                        </p>
                      </div>

                      <DropdownMenu>
                        <DropdownMenuTrigger
                          asChild
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button className={cn(
                            "h-6 w-6 flex items-center justify-center rounded-md flex-shrink-0 transition-opacity text-muted-foreground hover:text-foreground hover:bg-accent",
                            "opacity-0 group-hover:opacity-100",
                            isActive && "opacity-60"
                          )}>
                            <MoreHorizontal className="w-3.5 h-3.5" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-36">
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive text-sm"
                            onClick={(e) => handleDeleteChat(chat.id, e as any)}
                            disabled={deletingId === chat.id}
                          >
                            <Trash2 className="w-3.5 h-3.5 mr-2" />
                            {deletingId === chat.id ? 'Deleting…' : 'Delete'}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  );
                })}
              </div>
            )}
          </ScrollArea>
        </div>
      </aside>
    </>
  );
}