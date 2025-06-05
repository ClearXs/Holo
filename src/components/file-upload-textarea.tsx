import React, { useState, useRef } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Paperclip, Upload } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

interface FileUploadTextareaProps {
  placeholder?: string;
  className?: string;
  value: string;
  onChange: (value: string) => void;
  onHandleFile?: (file: File) => Promise<string>;
}

export const FileUploadTextarea = ({
  value,
  onChange,
  placeholder = 'Enter text or upload file...',
  className,
  onHandleFile,
}: FileUploadTextareaProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileRead = (file: File) => {
    setIsUploading(true);

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;

      // If textarea has content, ask user whether to replace or append
      if (value.trim()) {
        const shouldReplace = window.confirm(
          'The text box already contains content. Do you want to replace the existing content?\nClick "OK" to replace, click "Cancel" to append to the end.'
        );

        if (shouldReplace) {
          onChange(content);
        } else {
          onChange(value + '\n\n' + content);
        }
      } else {
        onChange(content);
      }

      toast({
        title: 'File parsed successfully',
        description: `${content.length} characters`,
      });
      setIsUploading(false);
    };

    reader.onerror = () => {
      toast({
        title: 'File reading failed',
        description: 'Please try again',
        variant: 'destructive',
      });
      setIsUploading(false);
    };

    reader.readAsText(file);
  };

  const handleFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const file = files[0];
    const maxSize = 10 * 1024 * 1024; // 10MB

    // File size check
    if (file.size > maxSize) {
      toast({
        title: 'File is too large, please select a file smaller than 10MB',
        variant: 'destructive',
      });
      return;
    }

    // Supported file types
    const supportedTypes = [
      'text/plain',
      'text/markdown',
      'application/json',
      'text/csv',
      '.txt',
      '.md',
      '.json',
      '.csv',
      '.doc',
      'docx',
      '.ppt',
      '.pptx',
      '.pdf',
      '.markdown',
      '.png',
      'jpeg',
      'jpg',
    ];

    const isSupported = supportedTypes.some(
      (type) =>
        file.type === type ||
        file.name.toLowerCase().endsWith(type.startsWith('.') ? type : '')
    );

    if (!isSupported) {
      toast({
        title: 'Unsupported file type',
        variant: 'destructive',
        description: 'Please select a txt, md, json or csv file.',
      });
      return;
    }

    if (onHandleFile) {
      setIsUploading(true);

      onHandleFile(file)
        .then((content) => {
          if (value.trim()) {
            const shouldReplace = window.confirm(
              'The text box already contains content. Do you want to replace the existing content?\nClick "OK" to replace, click "Cancel" to append to the end.'
            );

            if (shouldReplace) {
              onChange(content);
            } else {
              onChange(value + '\n\n' + content);
            }
          } else {
            onChange(content);
          }

          toast({
            title: 'File parsed successfully',
            description: `${content.length} characters`,
          });
        })
        .finally(() => setIsUploading(false));
    } else {
      handleFileRead(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className='relative'>
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type='file'
        accept='.txt,.md,.json,.csv,text/plain,text/markdown,application/json,text/csv,.pdf,.doc,.docx,.ppt,.pptx,image/png,image/jpeg'
        onChange={(e) => handleFileSelect(e.target.files)}
        className='hidden'
      />

      {/* Textarea container */}
      <div
        className={cn(
          'relative',
          isDragging && 'ring-2 ring-blue-500 ring-offset-2'
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={cn(
            'min-h-[200px] pr-12 resize-none',
            isDragging && 'border-blue-500 bg-blue-50',
            className
          )}
          disabled={isUploading}
        />

        {/* Drag overlay */}
        {isDragging && (
          <div className='absolute inset-0 bg-blue-50 bg-opacity-90 border-2 border-dashed border-blue-500 rounded-md flex items-center justify-center'>
            <div className='text-center'>
              <Upload className='mx-auto h-8 w-8 text-blue-500 mb-2' />
              <p className='text-blue-600 font-medium'>Drop files here</p>
              <p className='text-blue-500 text-sm'>
                Supports txt, md, json, csv formats
              </p>
            </div>
          </div>
        )}

        {/* Upload button */}
        <div className='absolute top-3 right-3'>
          <Button
            variant='ghost'
            size='sm'
            type='button'
            onClick={handleUploadClick}
            disabled={isUploading}
            className='h-8 w-8 p-0 hover:bg-gray-100'
            title='Upload file'
          >
            {isUploading ? (
              <div className='h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-gray-600' />
            ) : (
              <Paperclip className='h-4 w-4' />
            )}
          </Button>
        </div>
      </div>

      {/* Loading state */}
      {isUploading && (
        <div className='mt-2 flex items-center text-sm text-gray-600'>
          <div className='h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-gray-600 mr-2' />
          Parsing file...
        </div>
      )}

      {/* File format hint */}
      <div className='mt-2 text-xs text-gray-500'>
        Supports drag & drop upload or click 📎 button to select files (txt, md,
        json, csv, max 10MB)
      </div>
    </div>
  );
};
