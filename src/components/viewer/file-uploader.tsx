'use client';

import type React from 'react';

import { useState, useCallback, useRef, useEffect } from 'react';
import {
  Upload,
  X,
  ChevronDown,
  ChevronUp,
  FileText,
  Trash2,
  RotateCw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { IconFileUpload } from '@tabler/icons-react';

export interface UploadTask {
  id: string;
  fileName: string;
  status: 'uploading' | 'success' | 'error';
  progress: number;
  message?: string;
  destination?: string;
  file?: File;
}

export interface FileUploaderProps {
  onFileUpload?: (files: File[]) => void;
  onUploadComplete?: (tasks: UploadTask[]) => void;
  className?: string;
  children?: React.ReactNode;
}

export default function FileUploader({
  onFileUpload,
  onUploadComplete,
  className,
  children,
}: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadTasks, setUploadTasks] = useState<UploadTask[]>([]);
  const [showUploadTasks, setShowUploadTasks] = useState(false);
  const [isUploadTasksExpanded, setIsUploadTasksExpanded] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Clean up completed tasks after some time
  useEffect(() => {
    const completedTasks = uploadTasks.filter(
      (task) => task.status === 'success' || task.status === 'error'
    );

    if (completedTasks.length > 0) {
      const timer = setTimeout(() => {
        // Keep only tasks from the last 10 minutes
        const tenMinutesAgo = Date.now() - 10 * 60 * 1000;
        setUploadTasks((prev) =>
          prev.filter((task) => {
            // Keep all uploading tasks
            if (task.status === 'uploading') return true;
            // Filter out old completed tasks by ID timestamp
            const taskTimestamp = Number.parseInt(task.id.split('-')[1] || '0');
            return taskTimestamp > tenMinutesAgo;
          })
        );
      }, 5 * 60 * 1000); // Clean up after 5 minutes

      return () => clearTimeout(timer);
    }
  }, [uploadTasks]);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const { files } = e.dataTransfer;
      if (files && files.length > 0) {
        handleFileUpload(Array.from(files));
      }
    },
    [onFileUpload]
  );

  const handleFileUpload = useCallback(
    (files: File[]) => {
      setShowUploadTasks(true);

      // Notify parent component
      if (onFileUpload) {
        onFileUpload(files);
      }

      // Create upload tasks for each file
      const newTasks: UploadTask[] = files.map((file, index) => ({
        id: `task-${Date.now()}-${index}`,
        fileName: file.name,
        status: 'uploading',
        progress: 0,
        file,
      }));

      setUploadTasks((prev) => [...prev, ...newTasks]);

      // Simulate upload progress for each task
      newTasks.forEach((task) => {
        simulateFileUpload(task.id, task.fileName);
      });

      // Update overall progress
      const interval = setInterval(() => {}, 200);

      // Simulate upload completion
      setTimeout(() => {
        clearInterval(interval);

        // Get the final state of all tasks
        setUploadTasks((currentTasks) => {
          const completedTasks = currentTasks.map((task) => {
            if (task.status === 'uploading') {
              return {
                ...task,
                status: 'success' as const,
                progress: 100,
                destination: 'Root folder',
                message: 'Uploaded to Root folder',
              };
            }
            return task;
          });

          // Notify parent component of completion
          if (onUploadComplete) {
            onUploadComplete(completedTasks);
          }

          return completedTasks;
        });
      }, 3000);
    },
    [onFileUpload, onUploadComplete]
  );

  const simulateFileUpload = (taskId: string, fileName: string) => {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 10) + 5;

      if (progress >= 100) {
        clearInterval(interval);
        progress = 100;

        // Randomly decide if upload succeeds or fails (80% success rate)
        const isSuccess = Math.random() > 0.2;

        setUploadTasks((prev) =>
          prev.map((task) => {
            if (task.id === taskId) {
              if (isSuccess) {
                return {
                  ...task,
                  status: 'success',
                  progress: 100,
                  destination: 'Root folder',
                  message: 'Uploaded to Root folder',
                };
              } else {
                return {
                  ...task,
                  status: 'error',
                  progress: 100,
                  message:
                    'Unable to create upload session: placeholder file already exists',
                };
              }
            }
            return task;
          })
        );
      } else {
        setUploadTasks((prev) =>
          prev.map((task) =>
            task.id === taskId ? { ...task, progress } : task
          )
        );
      }
    }, 300 + Math.random() * 500);
  };

  const removeUploadTask = (taskId: string) => {
    setUploadTasks((prev) => prev.filter((task) => task.id !== taskId));
  };

  const retryUploadTask = (taskId: string, fileName: string) => {
    setUploadTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? { ...task, status: 'uploading', progress: 0 }
          : task
      )
    );
    simulateFileUpload(taskId, fileName);
  };

  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div
      className={cn('relative', className)}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {isDragging && (
        <div className='absolute inset-0 bg-white/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center'>
          <div className='w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mb-4'>
            <IconFileUpload className='h-10 w-10' />
          </div>
          <p className='text-2xl font-medium'>Drop file to upload</p>
          <p className='text-sm text-muted-foreground'>
            Support file type: .pptx | .docx | .xlsx | .pdf | .txt | .csv | .md
            | .markdown
          </p>
        </div>
      )}

      {showUploadTasks && uploadTasks.length > 0 && (
        <div className='absolute right-4 bottom-4 w-96 bg-white rounded-lg shadow-xl border z-40 overflow-hidden'>
          <div className='bg-indigo-600 text-white px-4 py-3 flex items-center justify-between'>
            <div className='flex items-center space-x-2'>
              <button onClick={() => setShowUploadTasks(false)}>
                <X className='h-5 w-5' />
              </button>
              <h3 className='font-medium'>Upload tasks</h3>
            </div>
            <div className='flex items-center space-x-2'>
              <button
                onClick={() => setIsUploadTasksExpanded(!isUploadTasksExpanded)}
              >
                {isUploadTasksExpanded ? (
                  <ChevronDown className='h-5 w-5' />
                ) : (
                  <ChevronUp className='h-5 w-5' />
                )}
              </button>
            </div>
          </div>

          {isUploadTasksExpanded && (
            <div className='max-h-80 overflow-y-auto'>
              {uploadTasks.map((task) => (
                <div
                  key={task.id}
                  className='p-3 border-b flex items-start space-x-3'
                >
                  <div className='w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0'>
                    <FileText className='h-4 w-4 text-yellow-500' />
                  </div>
                  <div className='flex-1 min-w-0'>
                    <p className='text-sm font-medium truncate'>
                      {task.fileName}
                    </p>
                    <p
                      className={cn(
                        'text-xs mt-0.5',
                        task.status === 'success'
                          ? 'text-green-500'
                          : task.status === 'error'
                          ? 'text-orange-500'
                          : 'text-gray-500'
                      )}
                    >
                      {task.message ||
                        (task.status === 'uploading'
                          ? `Uploading... ${task.progress}%`
                          : '')}
                    </p>
                    {task.status === 'uploading' && (
                      <div className='w-full bg-gray-200 rounded-full h-1 mt-1'>
                        <div
                          className='bg-blue-600 h-1 rounded-full'
                          style={{ width: `${task.progress}%` }}
                        ></div>
                      </div>
                    )}
                  </div>
                  <div className='flex items-center space-x-1'>
                    {task.status === 'error' && (
                      <button
                        className='text-gray-400 hover:text-gray-600'
                        onClick={() => retryUploadTask(task.id, task.fileName)}
                      >
                        <RotateCw className='h-4 w-4' />
                      </button>
                    )}
                    <button
                      className='text-gray-400 hover:text-gray-600'
                      onClick={() => removeUploadTask(task.id)}
                    >
                      <Trash2 className='h-4 w-4' />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {children}

      {!children && (
        <Button onClick={triggerFileInput} className='flex items-center gap-2'>
          <Upload className='h-4 w-4' />
          <span>Upload Files</span>
        </Button>
      )}
    </div>
  );
}
