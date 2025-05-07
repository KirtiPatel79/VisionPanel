import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
  } from "@/components/ui/alert-dialog"
  
  export default function ErrorDisplay({ error, onClose }) {
    if (!error) return null;
  
    return (
      <AlertDialog open={!!error} onOpenChange={() => onClose()}>
        <AlertDialogContent className="bg-destructive text-destructive-foreground"> {/* Use theme colors */}
          <AlertDialogHeader>
            <AlertDialogTitle>Error</AlertDialogTitle>
            <AlertDialogDescription>
              {error}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={onClose} variant="outline">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={onClose} >Okay</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  }