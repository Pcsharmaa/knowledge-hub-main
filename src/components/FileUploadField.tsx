import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Upload, File, X, CheckCircle } from 'lucide-react';

interface FileUploadFieldProps {
  label: string;
  accept?: string;
  maxSize?: number; // in MB
  value?: File | null;
  onFileSelected: (file: File | null) => void;
  uploadedUrl?: string;
  onUploadSuccess?: (url: string) => void;
  isUploading?: boolean;
  required?: boolean;
  helperText?: string;
}

export const FileUploadField = ({
  label,
  accept = '*',
  maxSize = 100,
  value,
  onFileSelected,
  uploadedUrl,
  onUploadSuccess,
  isUploading = false,
  required = false,
  helperText,
}: FileUploadFieldProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setError(null);

    if (!file) return;

    // Validate file size
    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > maxSize) {
      setError(`File size exceeds ${maxSize}MB limit`);
      return;
    }

    onFileSelected(file);
  };

  const handleClear = () => {
    onFileSelected(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Label htmlFor={label}>
          {label}
          {required && <span className="text-destructive">*</span>}
        </Label>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        className="hidden"
        id={label}
        disabled={isUploading}
      />

      {!uploadedUrl ? (
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="w-full justify-start"
          >
            <Upload className="h-4 w-4 mr-2" />
            {isUploading ? 'Uploading...' : 'Choose File'}
          </Button>
        </div>
      ) : (
        <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <span className="text-sm text-green-700 font-medium">File uploaded successfully</span>
        </div>
      )}

      {value && !uploadedUrl && (
        <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
          <div className="flex items-center gap-2">
            <File className="h-4 w-4" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{value.name}</p>
              <p className="text-xs text-muted-foreground">
                {(value.size / (1024 * 1024)).toFixed(2)} MB
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClear}
            disabled={isUploading}
            className="p-1 hover:bg-destructive/10 rounded"
          >
            <X className="h-4 w-4 text-destructive" />
          </button>
        </div>
      )}

      {error && <p className="text-sm text-destructive">{error}</p>}
      {helperText && <p className="text-xs text-muted-foreground">{helperText}</p>}
    </div>
  );
};
