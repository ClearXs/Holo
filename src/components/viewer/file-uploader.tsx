'use client';

import type React from 'react';

import { useState, useCallback, useRef, useEffect } from 'react';
import {
  Upload,
  X,
  MoreHorizontal,
  Plus,
  ChevronDown,
  ChevronUp,
  FileText,
  Trash2,
  RotateCw,
  AlertCircle,
  ArrowUp,
  GripHorizontal,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface UploadTask {
  id: string;
  fileName: string;
  status: 'uploading' | 'success' | 'error';
  progress: number;
  message?: string;
  destination?: string;
  file?: File;
  result?: any; // Store the result from the upload function
}

export interface UploadResult {
  success: boolean;
  message?: string;
  destination?: string;
  data?: any; // Any additional data returned from the upload
}

export interface FileUploaderProps {
  // Function to handle the actual file upload, returns a Promise
  uploadFunction?: (
    file: File,
    onProgress: (progress: number) => void
  ) => Promise<UploadResult>;
  onFileUpload?: (files: File[]) => void;
  onUploadComplete?: (tasks: UploadTask[]) => void;
  onUploadSuccess?: (task: UploadTask) => void;
  onUploadError?: (task: UploadTask, error: any) => void;
  className?: string;
  children?: React.ReactNode;
  // Optional validation
  acceptedFileTypes?: string[]; // e.g. ['.jpg', '.png', 'image/*']
  maxFileSize?: number; // in bytes
}

export default function FileUploader({
  uploadFunction,
  onFileUpload,
  onUploadComplete,
  onUploadSuccess,
  onUploadError,
  className,
  children,
  acceptedFileTypes,
  maxFileSize,
}: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadTasks, setUploadTasks] = useState<UploadTask[]>([]);
  const [showUploadTasks, setShowUploadTasks] = useState(false);
  const [isUploadTasksExpanded, setIsUploadTasksExpanded] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Panel position state
  const [panelPosition, setPanelPosition] = useState({ x: 0, y: 0 });
  const [isDraggingPanel, setIsDraggingPanel] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const panelRef = useRef<HTMLDivElement>(null);

  // For demo purposes, add a demo task if no uploadFunction is provided
  useEffect(() => {
    if (!uploadFunction && uploadTasks.length === 0) {
      // Add a demo task
      const demoTask: UploadTask = {
        id: `task-${Date.now()}-demo`,
        fileName: 'openDeveloperSecret.js',
        status: 'uploading',
        progress: 45,
      };
      setUploadTasks([demoTask]);
      simulateFileUpload(demoTask.id, demoTask.fileName);
    }
  }, [uploadFunction]);

  // Count active uploads
  const activeUploads = uploadTasks.filter(
    (task) => task.status === 'uploading'
  ).length;
  const errorUploads = uploadTasks.filter(
    (task) => task.status === 'error'
  ).length;
  const hasUploads = uploadTasks.length > 0;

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

  // Panel dragging handlers
  const handlePanelMouseDown = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      // Only start dragging if clicking on the header (not buttons)
      if ((e.target as HTMLElement).closest('button')) {
        return;
      }

      setIsDraggingPanel(true);

      // Calculate the offset from the mouse position to the panel's top-left corner
      if (panelRef.current) {
        const rect = panelRef.current.getBoundingClientRect();
        setDragOffset({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        });
      }
    },
    []
  );

  // Handle mouse move for panel dragging
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDraggingPanel) {
        // Calculate new position based on mouse position and offset
        setPanelPosition({
          x: e.clientX - dragOffset.x,
          y: e.clientY - dragOffset.y,
        });
      }
    };

    const handleMouseUp = () => {
      setIsDraggingPanel(false);
    };

    if (isDraggingPanel) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDraggingPanel, dragOffset]);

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

  const handleFileInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        handleFileUpload(Array.from(e.target.files));
      }
      // Reset input value
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    },
    [onFileUpload]
  );

  // Validate file before upload
  const validateFile = (file: File): { valid: boolean; message?: string } => {
    // Check file type if acceptedFileTypes is provided
    if (acceptedFileTypes && acceptedFileTypes.length > 0) {
      const fileType = file.type;
      const fileExtension = `.${file.name.split('.').pop()?.toLowerCase()}`;

      const isValidType = acceptedFileTypes.some((type) => {
        if (type.startsWith('.')) {
          // Extension check
          return fileExtension === type.toLowerCase();
        } else if (type.includes('*')) {
          // Wildcard MIME type check (e.g., "image/*")
          const [category] = type.split('/');
          return fileType.startsWith(`${category}/`);
        } else {
          // Exact MIME type check
          return fileType === type;
        }
      });

      if (!isValidType) {
        return {
          valid: false,
          message: `File type not allowed. Accepted types: ${acceptedFileTypes.join(
            ', '
          )}`,
        };
      }
    }

    // Check file size if maxFileSize is provided
    if (maxFileSize && file.size > maxFileSize) {
      const sizeMB = maxFileSize / (1024 * 1024);
      return {
        valid: false,
        message: `File too large. Maximum size: ${sizeMB.toFixed(2)} MB`,
      };
    }

    return { valid: true };
  };

  const handleFileUpload = useCallback(
    (files: File[]) => {
      setIsUploading(true);
      setUploadProgress(0);
      setShowUploadTasks(true);

      // Notify parent component
      if (onFileUpload) {
        onFileUpload(files);
      }

      // Create upload tasks for each file
      const newTasks: UploadTask[] = files.map((file, index) => {
        // Validate file
        const validation = validateFile(file);

        if (!validation.valid) {
          return {
            id: `task-${Date.now()}-${index}`,
            fileName: file.name,
            status: 'error',
            progress: 0,
            file,
            message: validation.message,
          };
        }

        return {
          id: `task-${Date.now()}-${index}`,
          fileName: file.name,
          status: 'uploading',
          progress: 0,
          file,
        };
      });

      setUploadTasks((prev) => [...prev, ...newTasks]);

      // Start uploading valid files
      const validTasks = newTasks.filter((task) => task.status === 'uploading');

      if (validTasks.length === 0) {
        setIsUploading(false);
        return;
      }

      // Process each file with the provided upload function or simulate if not provided
      validTasks.forEach((task) => {
        if (uploadFunction && task.file) {
          processFileUpload(task.id, task.file);
        } else {
          simulateFileUpload(task.id, task.fileName);
        }
      });

      // Update overall progress
      const interval = setInterval(() => {
        setUploadProgress((prev) => {
          const totalProgress = uploadTasks.reduce(
            (sum, task) => sum + task.progress,
            0
          );
          const avgProgress = totalProgress / uploadTasks.length;

          if (avgProgress >= 100) {
            clearInterval(interval);
            return 100;
          }
          return avgProgress;
        });
      }, 200);

      // Check if all uploads are complete
      const checkAllComplete = () => {
        const allComplete = uploadTasks.every(
          (task) => task.status === 'success' || task.status === 'error'
        );

        if (allComplete) {
          setIsUploading(false);

          if (onUploadComplete) {
            onUploadComplete(uploadTasks);
          }
        } else {
          // Check again after a delay
          setTimeout(checkAllComplete, 500);
        }
      };

      // Start checking for completion
      setTimeout(checkAllComplete, 1000);
    },
    [
      onFileUpload,
      onUploadComplete,
      uploadFunction,
      acceptedFileTypes,
      maxFileSize,
      uploadTasks,
    ]
  );

  // Process file upload using the provided upload function
  const processFileUpload = async (taskId: string, file: File) => {
    if (!uploadFunction) return;

    try {
      // Update progress callback
      const onProgress = (progress: number) => {
        setUploadTasks((prev) =>
          prev.map((task) =>
            task.id === taskId ? { ...task, progress } : task
          )
        );
      };

      // Call the provided upload function
      const result = await uploadFunction(file, onProgress);

      // Update task based on result
      setUploadTasks((prev) =>
        prev.map((task) => {
          if (task.id === taskId) {
            const updatedTask = {
              ...task,
              status: result.success ? 'success' : 'error',
              progress: 100,
              message: result.message,
              destination: result.destination,
              result: result.data,
            };

            // Call appropriate callback
            if (result.success && onUploadSuccess) {
              onUploadSuccess(updatedTask);
            } else if (!result.success && onUploadError) {
              onUploadError(updatedTask, result);
            }

            return updatedTask;
          }
          return task;
        })
      );
    } catch (error) {
      // Handle unexpected errors
      setUploadTasks((prev) =>
        prev.map((task) => {
          if (task.id === taskId) {
            const errorMessage =
              error instanceof Error ? error.message : 'Upload failed';
            const updatedTask = {
              ...task,
              status: 'error',
              progress: 100,
              message: errorMessage,
            };

            if (onUploadError) {
              onUploadError(updatedTask, error);
            }

            return updatedTask;
          }
          return task;
        })
      );
    }
  };

  // Simulate file upload (for demo purposes when no upload function is provided)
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
              const updatedTask = isSuccess
                ? {
                    ...task,
                    status: 'success' as const,
                    progress: 100,
                    destination: 'Root folder',
                    message: 'Uploaded to Root folder',
                  }
                : {
                    ...task,
                    status: 'error' as const,
                    progress: 100,
                    message:
                      'Unable to create upload session: placeholder file already exists',
                  };

              // Call appropriate callback
              if (isSuccess && onUploadSuccess) {
                onUploadSuccess(updatedTask);
              } else if (!isSuccess && onUploadError) {
                onUploadError(updatedTask, new Error(updatedTask.message));
              }

              return updatedTask;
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

  const retryUploadTask = (taskId: string) => {
    const task = uploadTasks.find((t) => t.id === taskId);
    if (!task || !task.file) return;

    setUploadTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? { ...t, status: 'uploading', progress: 0 } : t
      )
    );

    if (uploadFunction) {
      processFileUpload(taskId, task.file);
    } else {
      simulateFileUpload(taskId, task.fileName);
    }
  };

  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const toggleUploadTasksPanel = () => {
    setShowUploadTasks((prev) => !prev);
  };

  return (
    <div
      className={cn('relative', className)}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Drag Overlay */}
      {isDragging && (
        <div className='absolute inset-0 bg-white/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center'>
          <div className='w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mb-4'>
            <Upload className='h-10 w-10 text-blue-500' />
          </div>
          <p className='text-2xl font-medium text-gray-700'>
            Drop file to upload
          </p>
        </div>
      )}

      {/* Floating Upload Status Button - Always visible when there are uploads */}
      {hasUploads && (
        <div className='fixed right-6 bottom-6 z-[9999]'>
          <button
            onClick={toggleUploadTasksPanel}
            className={cn(
              'flex items-center gap-2 px-4 py-3 rounded-full shadow-lg',
              'transition-all duration-200 hover:scale-105',
              activeUploads > 0
                ? 'bg-blue-600 text-white'
                : errorUploads > 0
                ? 'bg-orange-500 text-white'
                : 'bg-green-500 text-white'
            )}
          >
            {activeUploads > 0 ? (
              <>
                <div className='h-3 w-3 rounded-full bg-white animate-pulse'></div>
                <span className='font-medium'>
                  Uploading {activeUploads} file{activeUploads !== 1 ? 's' : ''}
                </span>
              </>
            ) : errorUploads > 0 ? (
              <>
                <AlertCircle className='h-5 w-5' />
                <span className='font-medium'>
                  {errorUploads} error{errorUploads !== 1 ? 's' : ''}
                </span>
              </>
            ) : (
              <>
                <ArrowUp className='h-5 w-5' />
                <span className='font-medium'>View uploads</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Upload Tasks Panel - Now draggable */}
      {showUploadTasks && uploadTasks.length > 0 && (
        <div
          ref={panelRef}
          className='fixed w-96 bg-white rounded-lg shadow-xl border z-[9998] overflow-hidden'
          style={{
            left: panelPosition.x || 'auto',
            top: panelPosition.y || 'auto',
            right: panelPosition.x ? 'auto' : '24px',
            bottom: panelPosition.y ? 'auto' : '80px',
            cursor: isDraggingPanel ? 'grabbing' : 'auto',
          }}
        >
          <div
            className={cn(
              'bg-indigo-600 text-white px-4 py-3 flex items-center justify-between',
              isDraggingPanel ? 'cursor-grabbing' : 'cursor-grab'
            )}
            onMouseDown={handlePanelMouseDown}
          >
            <div className='flex items-center space-x-2'>
              <GripHorizontal className='h-5 w-5 text-white/70' />
              <button
                onClick={() => setShowUploadTasks(false)}
                className='hover:bg-white/20 rounded p-1'
              >
                <X className='h-4 w-4' />
              </button>
              <h3 className='font-medium'>Upload tasks</h3>
              {activeUploads > 0 && (
                <div className='flex items-center gap-1 bg-white/20 px-2 py-0.5 rounded text-xs'>
                  <div className='h-2 w-2 rounded-full bg-white animate-pulse'></div>
                  <span>{activeUploads} active</span>
                </div>
              )}
            </div>
            <div className='flex items-center space-x-2'>
              <button className='hover:bg-white/20 rounded p-1'>
                <MoreHorizontal className='h-4 w-4' />
              </button>
              <button
                onClick={triggerFileInput}
                className='hover:bg-white/20 rounded p-1'
              >
                <Plus className='h-4 w-4' />
              </button>
              <button
                onClick={() => setIsUploadTasksExpanded(!isUploadTasksExpanded)}
                className='hover:bg-white/20 rounded p-1'
              >
                {isUploadTasksExpanded ? (
                  <ChevronDown className='h-4 w-4' />
                ) : (
                  <ChevronUp className='h-4 w-4' />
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
                        onClick={() => retryUploadTask(task.id)}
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

      {/* Upload Progress */}
      {isUploading && (
        <div className='p-2 bg-blue-50'>
          <div className='flex items-center justify-between mb-1'>
            <span className='text-sm font-medium'>Uploading...</span>
            <span className='text-sm'>{Math.round(uploadProgress)}%</span>
          </div>
          <div className='w-full bg-gray-200 rounded-full h-1.5'>
            <div
              className='bg-blue-600 h-1.5 rounded-full'
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Hidden file input */}
      <input
        type='file'
        ref={fileInputRef}
        className='hidden'
        multiple
        onChange={handleFileInputChange}
        accept={acceptedFileTypes?.join(',')}
      />

      {/* Render children */}
      {children}

      {/* If no children, render a default upload button */}
      {!children && (
        <Button onClick={triggerFileInput} className='flex items-center gap-2'>
          <Upload className='h-4 w-4' />
          <span>Upload Files</span>
        </Button>
      )}
    </div>
  );
}
