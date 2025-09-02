import { useState, useCallback } from "react";
import { Upload, X, Image as ImageIcon, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ObjectUploader } from "./ObjectUploader";
import { apiRequest } from "@/lib/queryClient";
import type { UploadResult } from "@uppy/core";

interface PhotoUploadProps {
  photos: File[];
  onPhotosChange: (photos: File[]) => void;
  onUrlsChange?: (urls: string[]) => void;
}

interface UploadedFile {
  file: File;
  url: string;
}

export default function PhotoUpload({ photos, onPhotosChange, onUrlsChange }: PhotoUploadProps) {
  const { toast } = useToast();
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const removePhoto = (index: number) => {
    const newUploadedFiles = uploadedFiles.filter((_, i) => i !== index);
    setUploadedFiles(newUploadedFiles);
    onPhotosChange(newUploadedFiles.map(uf => uf.file));
    onUrlsChange?.(newUploadedFiles.map(uf => uf.url));
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    // Check file limits
    if (uploadedFiles.length + files.length > 25) {
      toast({
        title: "Too many files",
        description: `You can only upload up to 25 files total. You currently have ${uploadedFiles.length} files.`,
        variant: "destructive",
      });
      return;
    }

    // Validate file types and sizes
    const validFiles: File[] = [];
    const invalidFiles: string[] = [];

    files.forEach((file) => {
      const isValidImage = file.type.startsWith('image/');
      const isValidVideo = file.type.startsWith('video/');
      
      if (isValidImage) {
        if (file.size <= 10 * 1024 * 1024) { // 10MB for images
          validFiles.push(file);
        } else {
          invalidFiles.push(`${file.name} (image too large - max 10MB)`);
        }
      } else if (isValidVideo) {
        if (file.size <= 50 * 1024 * 1024) { // 50MB for videos
          validFiles.push(file);
        } else {
          invalidFiles.push(`${file.name} (video too large - max 50MB)`);
        }
      } else {
        invalidFiles.push(`${file.name} (unsupported format)`);
      }
    });

    if (invalidFiles.length > 0) {
      toast({
        title: "Some files couldn't be uploaded",
        description: invalidFiles.join(', '),
        variant: "destructive",
      });
    }

    if (validFiles.length === 0) return;

    setIsUploading(true);

    // Upload files to cloud storage
    const newUploadedFiles: UploadedFile[] = [];
    
    for (const file of validFiles) {
      try {
        console.log('Starting upload for file:', file.name);
        
        // Get upload URL
        const response = await apiRequest("POST", "/api/upload-url");
        console.log('Upload URL response status:', response.status);
        
        if (!response.ok) {
          throw new Error(`Failed to get upload URL: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Got upload URL data:', data);
        
        // Upload file to cloud
        const uploadResponse = await fetch(data.uploadURL, {
          method: 'PUT',
          body: file,
          headers: {
            'Content-Type': file.type,
          },
        });
        
        console.log('Upload response status:', uploadResponse.status);

        if (uploadResponse.ok) {
          console.log('Upload successful for:', file.name);
          newUploadedFiles.push({
            file,
            url: data.uploadURL.split('?')[0], // Remove query params to get clean URL
          });
        } else {
          throw new Error(`Upload failed with status: ${uploadResponse.status}`);
        }
      } catch (error) {
        console.error('Upload failed for file:', file.name, error);
        toast({
          title: "Upload failed",
          description: `Failed to upload ${file.name}: ${error instanceof Error ? error.message : 'Unknown error'}`,
          variant: "destructive",
        });
      }
    }

    setIsUploading(false);

    if (newUploadedFiles.length > 0) {
      const allUploadedFiles = [...uploadedFiles, ...newUploadedFiles];
      setUploadedFiles(allUploadedFiles);
      onPhotosChange(allUploadedFiles.map(uf => uf.file));
      onUrlsChange?.(allUploadedFiles.map(uf => uf.url));
      
      toast({
        title: "Upload successful",
        description: `${newUploadedFiles.length} file(s) uploaded to cloud storage`,
      });
    }

    // Reset the input
    event.target.value = '';
  };

  return (
    <section id="upload-section" className="py-16 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h3 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">Upload Your Photos & Videos</h3>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Drag and drop up to 25 photos and videos (up to 30 seconds each) that tell your story. We'll arrange them into a beautiful video montage.
          </p>
        </div>

        <div className="flex justify-center">
          <div className="text-center">
            <input
              type="file"
              multiple
              accept="image/*,video/*"
              onChange={handleFileUpload}
              className="hidden"
              id="file-upload"
              data-testid="file-input"
            />
            <Button
              onClick={() => document.getElementById('file-upload')?.click()}
              className="bg-primary hover:bg-primary/90 text-white px-8 py-4 rounded-xl text-lg font-semibold shadow-lg"
              data-testid="button-upload"
              disabled={isUploading}
            >
              {isUploading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-5 w-5" />
                  {uploadedFiles.length === 0 ? 'Choose Photos & Videos' : `Upload More Files (${uploadedFiles.length}/25)`}
                </>
              )}
            </Button>
            <p className="text-sm text-gray-500 mt-4">
              Maximum 25 files • JPG, PNG, HEIC, MP4, MOV • Photos up to 10MB, Videos up to 50MB & 30 seconds
            </p>
          </div>
        </div>

        {uploadedFiles.length > 0 && (
          <div className="mt-8">
            <h5 className="text-lg font-semibold text-gray-900 mb-4">
              Uploaded Files ({uploadedFiles.length} of 25)
            </h5>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
              {uploadedFiles.map((uploadedFile, index) => (
                <div key={index} className="relative group" data-testid={`photo-preview-${index}`}>
                  {uploadedFile.file.type.startsWith('video/') ? (
                    <video
                      src={URL.createObjectURL(uploadedFile.file)}
                      className="w-full h-24 object-cover rounded-lg shadow-sm"
                      muted
                    />
                  ) : (
                    <img
                      src={URL.createObjectURL(uploadedFile.file)}
                      alt={`Uploaded file ${index + 1}`}
                      className="w-full h-24 object-cover rounded-lg shadow-sm"
                    />
                  )}
                  <div className="absolute top-1 left-1 bg-green-500 text-white text-xs px-2 py-1 rounded">
                    ✓ Stored
                  </div>
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      removePhoto(index);
                    }}
                    className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full w-6 h-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    data-testid={`button-remove-photo-${index}`}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
