
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { FileText, Save, Download } from "lucide-react"
import { useForm } from "react-hook-form"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"

interface ContractFormValues {
  title: string
  type: string
  content: string
}

export function ContractGenerator() {
  const form = useForm<ContractFormValues>({
    defaultValues: {
      title: "",
      type: "",
      content: ""
    }
  })

  const onSubmit = (data: ContractFormValues) => {
    console.log(data)
  }

  return (
    <div className="flex-1 overflow-y-auto pb-32 md:pb-24 px-4 md:px-8 lg:px-12 space-y-6 w-full bg-gradient-to-b from-[#403E43] to-[#221F26]">
      <div className="max-w-4xl mx-auto pt-8">
        <div className="flex items-center gap-3 mb-8">
          <FileText className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold text-white">Contract Generator</h1>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="glass-morphism rounded-lg p-6 space-y-6">
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white">Contract Title</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter contract title"
                        className="bg-black/30 border-white/10 text-white placeholder:text-gray-400"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white">Contract Type</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g., Employment, NDA, Service Agreement"
                        className="bg-black/30 border-white/10 text-white placeholder:text-gray-400"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white">Contract Content</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Enter your contract content here..."
                        className="min-h-[400px] bg-black/30 border-white/10 text-white placeholder:text-gray-400"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex gap-4 justify-end pt-4">
              <Button 
                type="button" 
                variant="outline" 
                className="text-white border-white/10 hover:bg-white/5"
                onClick={() => form.reset()}
              >
                <Save className="w-4 h-4 mr-2" />
                Save Draft
              </Button>
              <Button type="submit" className="bg-primary hover:bg-primary/90">
                <Download className="w-4 h-4 mr-2" />
                Generate Contract
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  )
}
