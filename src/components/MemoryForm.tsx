'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

interface MemoryFormProps {
    capsuleId: string;
    onSuccess?: () => void;
}

type MemoryType = 'text' | 'image' | 'audio' | 'video';

export function MemoryForm({ capsuleId, onSuccess }: MemoryFormProps) {
    const [type, setType] = useState<MemoryType>('text');
    const [textContent, setTextContent] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [dragActive, setDragActive] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const acceptedFiles = {
        image: 'image/*',
        audio: 'audio/*',
        video: 'video/*',
    };

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setFile(e.dataTransfer.files[0]);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const formData = new FormData();
            formData.append('type', type);

            if (type === 'text') {
                if (!textContent.trim()) {
                    toast.error('Please enter some text');
                    return;
                }
                formData.append('content', textContent);
            } else {
                if (!file) {
                    toast.error('Please select a file');
                    return;
                }
                formData.append('file', file);
            }

            const response = await fetch(`/api/capsules/${capsuleId}/upload`, {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to add memory');
            }

            toast.success('Memory added successfully!');
            setTextContent('');
            setFile(null);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
            onSuccess?.();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Failed to add memory');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Memory Type Selection */}
            <div>
                <Label className="text-gray-300 mb-3 block">Memory Type</Label>
                <div className="grid grid-cols-4 gap-2">
                    {(['text', 'image', 'audio', 'video'] as MemoryType[]).map((t) => (
                        <button
                            key={t}
                            type="button"
                            onClick={() => {
                                setType(t);
                                setFile(null);
                            }}
                            className={`p-3 rounded-lg border transition-all ${type === t
                                    ? 'bg-purple-600/30 border-purple-500 text-purple-300'
                                    : 'bg-gray-800/50 border-gray-700 text-gray-400 hover:border-gray-600'
                                }`}
                        >
                            <div className="text-2xl mb-1">
                                {t === 'text' && '📝'}
                                {t === 'image' && '🖼️'}
                                {t === 'audio' && '🎵'}
                                {t === 'video' && '🎬'}
                            </div>
                            <div className="text-xs capitalize">{t}</div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Text Input */}
            {type === 'text' && (
                <div>
                    <Label htmlFor="textContent" className="text-gray-300 mb-2 block">
                        Your Memory
                    </Label>
                    <Textarea
                        id="textContent"
                        value={textContent}
                        onChange={(e) => setTextContent(e.target.value)}
                        placeholder="Write your memory here... Share a thought, a letter, or a special message for the future."
                        className="min-h-[150px] bg-gray-800/50 border-gray-700 text-white placeholder:text-gray-500 focus:border-purple-500"
                    />
                </div>
            )}

            {/* File Upload */}
            {type !== 'text' && (
                <div>
                    <Label className="text-gray-300 mb-2 block">
                        Upload {type.charAt(0).toUpperCase() + type.slice(1)}
                    </Label>
                    <div
                        className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-all ${dragActive
                                ? 'border-purple-500 bg-purple-500/10'
                                : 'border-gray-700 hover:border-gray-600'
                            }`}
                        onDragEnter={handleDrag}
                        onDragLeave={handleDrag}
                        onDragOver={handleDrag}
                        onDrop={handleDrop}
                    >
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept={acceptedFiles[type as keyof typeof acceptedFiles]}
                            onChange={(e) => setFile(e.target.files?.[0] || null)}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />

                        {file ? (
                            <div className="space-y-2">
                                <div className="text-4xl">
                                    {type === 'image' && '🖼️'}
                                    {type === 'audio' && '🎵'}
                                    {type === 'video' && '🎬'}
                                </div>
                                <p className="text-purple-400 font-medium">{file.name}</p>
                                <p className="text-gray-500 text-sm">
                                    {(file.size / (1024 * 1024)).toFixed(2)} MB
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <div className="text-4xl opacity-50">
                                    {type === 'image' && '🖼️'}
                                    {type === 'audio' && '🎵'}
                                    {type === 'video' && '🎬'}
                                </div>
                                <p className="text-gray-400">
                                    Drag and drop or click to upload
                                </p>
                                <p className="text-gray-500 text-sm">Max file size: 10MB</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Submit Button */}
            <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-6"
            >
                {isLoading ? (
                    <span className="flex items-center gap-2">
                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                            <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                                fill="none"
                            />
                            <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                            />
                        </svg>
                        Adding Memory...
                    </span>
                ) : (
                    <span className="flex items-center gap-2">
                        <span>✨</span>
                        Add Memory to Capsule
                    </span>
                )}
            </Button>
        </form>
    );
}
