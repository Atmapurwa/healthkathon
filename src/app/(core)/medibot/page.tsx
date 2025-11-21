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
											case 'text':
												return (
													<MessageResponse key={`${message.id}-${i}`}>
														{part.text}
													</MessageResponse>
												);
											case 'tool-addResource':
											case 'tool-getInformation':
												return (
													<div key={`${message.id}-${i}`} className="my-2 p-3 bg-muted rounded-md">
														<p className="text-sm font-medium mb-2">
															{part.state === 'output-available' ? '✓ Called' : '⏳ Calling'} tool: <code className="text-xs bg-background px-1.5 py-0.5 rounded">{part.type}</code>
														</p>
														<pre className="text-xs bg-background p-2 rounded overflow-x-auto">
															{JSON.stringify(part.input, null, 2)}
														</pre>
														{part.state === 'output-available' && part.output !== undefined && (
															<div className="mt-2 pt-2 border-t">
																<p className="text-xs font-medium mb-1">Output:</p>
																<pre className="text-xs bg-background p-2 rounded overflow-x-auto">
																	{typeof part.output === 'string'
																		? part.output
																		: JSON.stringify(part.output, null, 2)}
																</pre>
															</div>
														)}
													</div>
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