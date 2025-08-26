import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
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
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      setIsDragOver(false);
      
      const newPhotos = [...photos, ...acceptedFiles];
      
      if (newPhotos.length > 25) {
        toast({
          title: "Too many files",
          description: "You can upload a maximum of 25 photos and videos",
          variant: "destructive",
        });
        return;
      }

      // Validate file sizes
      const oversizedFiles = acceptedFiles.filter(file => {
        const isVideo = file.type.startsWith('video/');
        const maxSize = isVideo ? 50 * 1024 * 1024 : 10 * 1024 * 1024; // 50MB for videos, 10MB for photos
        return file.size > maxSize;
      });
      if (oversizedFiles.length > 0) {
        toast({
          title: "File too large",
          description: "Photos must be under 10MB, videos must be under 50MB",
          variant: "destructive",
        });
        return;
      }

      onPhotosChange(newPhotos);
      
      toast({
        title: "Files uploaded",
        description: `${acceptedFiles.length} file(s) added successfully`,
      });
    },
    [photos, onPhotosChange, toast]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    onDragEnter: () => setIsDragOver(true),
    onDragLeave: () => setIsDragOver(false),
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.heic'],
      'video/*': ['.mp4', '.mov', '.avi', '.wmv', '.mkv']
    },
    maxFiles: 25 - photos.length,
    maxSize: 50 * 1024 * 1024, // 50MB for videos
  });

  const removePhoto = (index: number) => {
    const newUploadedFiles = uploadedFiles.filter((_, i) => i !== index);
    setUploadedFiles(newUploadedFiles);
    onPhotosChange(newUploadedFiles.map(uf => uf.file));
    onUrlsChange?.(newUploadedFiles.map(uf => uf.url));
  };

  const handleGetUploadParameters = async () => {
    try {
      const response = await apiRequest("POST", "/api/upload-url");
      const data = await response.json();
      return {
        method: "PUT" as const,
        url: data.uploadURL,
      };
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to get upload URL",
        variant: "destructive",
      });
      throw error;
    }
  };

  const handleUploadComplete = (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    const successful = result.successful;
    if (successful.length > 0) {
      const newUploadedFiles: UploadedFile[] = successful.map((file) => ({
        file: file.data as File,
        url: file.uploadURL || "",
      }));
      
      const allUploadedFiles = [...uploadedFiles, ...newUploadedFiles];
      setUploadedFiles(allUploadedFiles);
      onPhotosChange(allUploadedFiles.map(uf => uf.file));
      onUrlsChange?.(allUploadedFiles.map(uf => uf.url));
      
      toast({
        title: "Upload successful",
        description: `${successful.length} file(s) uploaded to cloud storage`,
      });
    }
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

        <div
          {...getRootProps()}
          className={`bg-gray-50 border-2 border-dashed rounded-2xl p-8 lg:p-12 text-center transition-colors cursor-pointer ${
            isDragActive || isDragOver
              ? 'border-primary bg-primary/5'
              : 'border-gray-300 hover:border-primary hover:bg-primary/5'
          }`}
          data-testid="dropzone-upload"
        >
          <input {...getInputProps()} />
          <div className="max-w-md mx-auto">
            <Upload className="h-16 w-16 text-gray-400 mx-auto mb-6" />
            <h4 className="text-2xl font-semibold text-gray-900 mb-4">
              {isDragActive ? 'Drop your files here' : 'Drop your photos & videos here'}
            </h4>
            <p className="text-gray-600 mb-6">or click to browse your files</p>
            <Button 
              className="bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-lg font-semibold"
              data-testid="button-choose-photos"
            >
              Choose Photos & Videos
            </Button>
            <p className="text-sm text-gray-500 mt-4">
              Maximum 25 files • JPG, PNG, HEIC, MP4, MOV • Photos up to 10MB, Videos up to 50MB & 30 seconds
            </p>
          </div>
        </div>

        <div className="mt-8 flex justify-center">
          <ObjectUploader
            maxNumberOfFiles={25 - uploadedFiles.length}
            maxFileSize={50 * 1024 * 1024} // 50MB for videos
            onGetUploadParameters={handleGetUploadParameters}
            onComplete={handleUploadComplete}
            buttonClassName="bg-accent hover:bg-accent/90 text-white px-8 py-4 rounded-xl text-lg font-semibold shadow-lg"
          >
            <Plus className="mr-2 h-5 w-5" />
            Upload More Files ({uploadedFiles.length}/25)
          </ObjectUploader>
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
