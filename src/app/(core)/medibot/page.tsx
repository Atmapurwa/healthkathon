'use client';

import { Conversation, ConversationContent, ConversationEmptyState, ConversationScrollButton } from '@/components/ai-elements/conversation';
import { Message, MessageContent, MessageResponse } from '@/components/ai-elements/message';
import { PromptInput, PromptInputMessage, PromptInputSubmit, PromptInputTextarea } from '@/components/ai-elements/prompt-input';
import { Separator } from '@/components/ui/separator';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { createClient } from '@/lib/supabase/client';
import { useChat } from '@ai-sdk/react';
import { MessageSquare } from 'lucide-react';
import { useState } from 'react';

export default function Chat() {
	const supabase = createClient();
	const [input, setInput] = useState('');
	const { messages, sendMessage, status } = useChat();

	const handleSubmit = (e: PromptInputMessage) => {
		// e.preventDefault();
		if (input.trim()) {
			sendMessage({ text: input });
			setInput('');
		}
	};

	return (

		<section className="h-full flex flex-col mx-auto w-full overflow-hidden max-h-dvh">

			<header className="flex h-16 shrink-0 items-center gap-2 justify-between px-4 relative">
				<div className="flex items-center gap-2">
					<SidebarTrigger className="-ml-1 text-bodyText selector1" />
					<Separator orientation="vertical" className="mr-2 h-4" />
					<h3 className='font-bold'>Medibot</h3>
				</div>
			</header>

			<Conversation>
				<ConversationContent className='max-w-2xl mx-auto'>
					{messages.length === 0 ? (
						<ConversationEmptyState
							icon={<MessageSquare className="size-12" />}
							title="Start a conversation"
							description="Type a message below to begin chatting"
						/>
					) : (
						messages.map((message) => (
							<Message from={message.role} key={message.id}>
								<MessageContent>
									{message.parts.map((part, i) => {
										switch (part.type) {
											case 'text': // we don't use any reasoning or tool calls in this example
												return (
													<MessageResponse key={`${message.id}-${i}`}>
														{part.text}
													</MessageResponse>
												);
											default:
												return null;
										}
									})}
								</MessageContent>
							</Message>
						))
					)}
				</ConversationContent>
				<ConversationScrollButton />
			</Conversation>

			<div className='grid px-4 pb-4 gap-y-2 max-w-2xl mx-auto w-full shrink-0'>
				<PromptInput
					onSubmit={handleSubmit}
					className="mt-4 w-full max-w-2xl mx-auto relative"
				>
					<PromptInputTextarea
						value={input}
						placeholder="Say something..."
						onChange={(e) => setInput(e.currentTarget.value)}
						className="pr-12"
					/>
					<PromptInputSubmit
						status={status === 'streaming' ? 'streaming' : 'ready'}
						disabled={!input.trim()}
						className="absolute bottom-1 right-1"
					/>
				</PromptInput>
			</div>


		</section>
	);
}