// filepath: src\components\KeyGenerationPopup.js
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
  } from "@/components/ui/dialog"
  import { Input } from "@/components/ui/input";
  import { Label } from "@/components/ui/label";
  import { Button } from "@/components/ui/button";
  import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
  
  export default function KeyGenerationPopup({ show, onClose, selectedProduct, setSelectedProduct, selectedDuration, setSelectedDuration, numberOfKeys, setNumberOfKeys, onGenerateKey }) {
    return (
      <Dialog open={show} onOpenChange={onClose}>
        <DialogContent className="bg-card text-foreground border border-border"> {/* Use theme colors */}
          <DialogHeader>
            <DialogTitle>Generate Key</DialogTitle>
            <DialogDescription>
              Create new license keys for your users.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="product" className="text-right text-muted-foreground"> {/* Use theme colors */}
                Product
              </Label>
              <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                <SelectTrigger className="col-span-3 bg-input text-foreground">
                  <SelectValue placeholder="Select a product" />
                </SelectTrigger>
                <SelectContent className="bg-popover text-popover-foreground">
                  <SelectItem value="Vision">Vision</SelectItem>
                  <SelectItem value="Lethal">Lethal</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="duration" className="text-right text-muted-foreground"> {/* Use theme colors */}
                Duration
              </Label>
              <Select value={selectedDuration} onValueChange={setSelectedDuration}>
                <SelectTrigger className="col-span-3 bg-input text-foreground">
                  <SelectValue placeholder="Select duration" />
                </SelectTrigger>
                <SelectContent className="bg-popover text-popover-foreground">
                  <SelectItem value="Day">Day</SelectItem>
                  <SelectItem value="Week">Week</SelectItem>
                  <SelectItem value="Month">Month</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="keys" className="text-right text-muted-foreground"> {/* Use theme colors */}
                Number of Keys
              </Label>
              <Input
                type="number"
                id="keys"
                min="1"
                max="30"
                value={numberOfKeys}
                onChange={(e) => {
                  const value = parseInt(e.target.value) || 1;
                  setNumberOfKeys(value > 30 ? 1 : Math.max(1, value));
                }}
                onClick={(e) => e.target.select()}
                className="col-span-3 bg-input text-foreground border border-border focus:outline-none focus:border-primary shadow-sm" // Use theme colors
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button>Generate</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }