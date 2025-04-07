import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Upload, Code, FileText } from 'lucide-react';

interface AbiInputProps {
  onAbiSubmit: (abi: any[]) => void;
}

export default function AbiInput({ onAbiSubmit }: AbiInputProps) {
  const [open, setOpen] = useState(false);
  const [inputMethod, setInputMethod] = useState<'paste' | 'file'>('paste');
  const [abiInput, setAbiInput] = useState('');
  const [fileInput, setFileInput] = useState<File | null>(null);
  const { toast } = useToast();

  const handleAbiSubmit = () => {
    if (inputMethod === 'paste') {
      try {
        const parsedAbi = JSON.parse(abiInput.trim());
        if (!Array.isArray(parsedAbi)) {
          throw new Error('ABI must be an array');
        }
        onAbiSubmit(parsedAbi);
        setOpen(false);
        toast({
          title: 'ABI loaded successfully',
          description: `Loaded ${parsedAbi.filter(item => item.type === 'function').length} functions`,
        });
      } catch (error) {
        toast({
          title: 'Invalid ABI format',
          description: 'Please enter a valid JSON array',
          variant: 'destructive',
        });
      }
    } else if (inputMethod === 'file' && fileInput) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const result = e.target?.result as string;
          const parsedAbi = JSON.parse(result);
          if (!Array.isArray(parsedAbi)) {
            throw new Error('ABI must be an array');
          }
          onAbiSubmit(parsedAbi);
          setOpen(false);
          toast({
            title: 'ABI loaded successfully',
            description: `Loaded ${parsedAbi.filter(item => item.type === 'function').length} functions from file`,
          });
        } catch (error) {
          toast({
            title: 'Invalid ABI format',
            description: 'The selected file does not contain a valid ABI',
            variant: 'destructive',
          });
        }
      };
      reader.readAsText(fileInput);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFileInput(e.target.files[0]);
    }
  };

  return (
    <>
      <Button 
        variant="outline" 
        size="sm" 
        className="text-xs gap-1 h-8"
        onClick={() => setOpen(true)}
      >
        <Code className="h-3.5 w-3.5" />
        <span>Input ABI</span>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Input Contract ABI</DialogTitle>
            <DialogDescription>
              Paste JSON ABI or upload an ABI file to interact with your contract
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="paste" value={inputMethod} onValueChange={(v) => setInputMethod(v as 'paste' | 'file')}>
            <TabsList className="grid grid-cols-2 mb-4">
              <TabsTrigger value="paste" className="flex gap-1 items-center">
                <Code className="h-4 w-4" />
                <span>Paste ABI</span>
              </TabsTrigger>
              <TabsTrigger value="file" className="flex gap-1 items-center">
                <FileText className="h-4 w-4" />
                <span>Upload File</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="paste" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="abi-input">ABI JSON</Label>
                <Textarea
                  id="abi-input"
                  placeholder='[{"inputs":[],"stateMutability":"nonpayable","type":"constructor"}...]'
                  className="h-[300px] font-mono text-sm"
                  value={abiInput}
                  onChange={(e) => setAbiInput(e.target.value)}
                />
              </div>
            </TabsContent>

            <TabsContent value="file" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="file-input">ABI File</Label>
                <div className="border rounded-md p-8 flex flex-col items-center justify-center gap-4">
                  <Upload className="h-10 w-10 text-muted-foreground" />
                  <div className="text-center">
                    <p className="text-sm">Drag and drop your ABI file, or</p>
                    <div className="mt-2">
                      <Input 
                        id="file-input" 
                        type="file" 
                        accept=".json" 
                        className="hidden"
                        onChange={handleFileChange}
                      />
                      <Button asChild size="sm">
                        <label htmlFor="file-input">Browse</label>
                      </Button>
                    </div>
                  </div>
                  {fileInput && (
                    <div className="mt-2 text-sm text-center">
                      <p>Selected file: <span className="font-medium">{fileInput.name}</span></p>
                    </div>
                  )}
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAbiSubmit} disabled={(inputMethod === 'paste' && !abiInput) || (inputMethod === 'file' && !fileInput)}>
              Load ABI
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}