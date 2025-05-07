import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  } from "@/components/ui/table"
  import { Button } from "@/components/ui/button";
  
  export default function LicenseTable({ licenses }) {
    return (
      <Table className="w-full text-center shadow-lg border-collapse overflow-hidden rounded-xl border border-border bg-card"> {/* Use theme colors */}
        <TableCaption>A list of your recent licenses.</TableCaption>
        <TableHeader>
          <TableRow className="bg-secondary text-secondary-foreground"> {/* Use theme colors */}
            <TableHead className="p-4 border-b border-border">License Key</TableHead> {/* Use theme colors */}
            <TableHead className="p-4 border-b border-border">Status</TableHead> {/* Use theme colors */}
            <TableHead className="p-4 border-b border-border">Actions</TableHead> {/* Use theme colors */}
          </TableRow>
        </TableHeader>
        <TableBody>
          {licenses.length > 0 ? (
            licenses.map((license, index) => (
              <TableRow key={license.key} className={`${index % 2 === 0 ? "bg-muted" : "bg-card"} hover:bg-accent`}> {/* Use theme colors */}
                <TableCell className="p-4 font-mono text-foreground">{license.key}</TableCell> {/* Use theme colors */}
                <TableCell className={`p-4 font-semibold ${license.status === "Banned" ? "text-red-500" : "text-green-500"}`}>
                  {license.status}
                </TableCell>
                <TableCell className="p-4 flex gap-2 justify-center flex-wrap">
                  {license.status === "Active" ? (
                    <Button variant="destructive" size="sm">Ban</Button>
                  ) : (
                    <Button variant="outline" size="sm">Unban</Button>
                  )}
                  <Button variant="outline" size="sm">Reset HWID</Button>
                  <Button variant="destructive" size="sm">Delete</Button>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={3} className="p-4 text-muted-foreground">No licenses found</TableCell> {/* Use theme colors */}
            </TableRow>
          )}
        </TableBody>
      </Table>
    );
  }