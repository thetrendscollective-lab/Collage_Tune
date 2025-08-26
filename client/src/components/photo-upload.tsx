import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, X, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface PhotoUploadProps {
  photos: File[];
  onPhotosChange: (photos: File[]) => void;
}

export default function PhotoUpload({ photos, onPhotosChange }: PhotoUploadProps) {
  const { toast } = useToast();
  const [isDragOver, setIsDragOver] = useState(false);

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
    const newPhotos = photos.filter((_, i) => i !== index);
    onPhotosChange(newPhotos);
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

        {photos.length > 0 && (
          <div className="mt-8">
            <h5 className="text-lg font-semibold text-gray-900 mb-4">
              Uploaded Files ({photos.length} of 25)
            </h5>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
              {photos.map((photo, index) => (
                <div key={index} className="relative group" data-testid={`photo-preview-${index}`}>
                  {photo.type.startsWith('video/') ? (
                    <video
                      src={URL.createObjectURL(photo)}
                      className="w-full h-24 object-cover rounded-lg shadow-sm"
                      muted
                    />
                  ) : (
                    <img
                      src={URL.createObjectURL(photo)}
                      alt={`Uploaded file ${index + 1}`}
                      className="w-full h-24 object-cover rounded-lg shadow-sm"
                    />
                  )}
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
