import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FileText, BarChart3, Download, CheckCircle, ArrowRight } from 'lucide-react'

export default function HomePage() {
  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-primary/10 rounded-2xl">
              <FileText className="h-12 w-12 text-primary" />
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-balance">
            Smart Form Builder
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto text-pretty">
            Create beautiful forms, collect responses, and analyze data with powerful 
            charts and Excel export capabilities.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button asChild size="lg">
              <Link href="/login">
                Get Started
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/login">
                Admin Login
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-12">
            Everything you need to collect and analyze data
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <div className="p-3 bg-primary/10 rounded-lg w-fit mb-2">
                  <FileText className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Form Builder</CardTitle>
                <CardDescription>
                  Create forms with text questions, multiple choice, and checkboxes. 
                  Customize and publish with a single click.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="p-3 bg-chart-2/10 rounded-lg w-fit mb-2">
                  <BarChart3 className="h-6 w-6 text-chart-2" />
                </div>
                <CardTitle>Analytics Dashboard</CardTitle>
                <CardDescription>
                  Visualize responses with beautiful pie charts and bar graphs. 
                  Track response trends over time.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="p-3 bg-chart-3/10 rounded-lg w-fit mb-2">
                  <Download className="h-6 w-6 text-chart-3" />
                </div>
                <CardTitle>Excel Export</CardTitle>
                <CardDescription>
                  Export all your response data to Excel with a single click. 
                  Includes summary and detailed sheets.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-12">How It Works</h2>
          <div className="space-y-6">
            {[
              { step: 1, title: 'Create Your Form', description: 'Add questions, set options, and customize your form in minutes.' },
              { step: 2, title: 'Share the Link', description: 'Publish your form and share the unique URL with respondents.' },
              { step: 3, title: 'Collect Responses', description: 'Watch responses come in and see real-time analytics.' },
              { step: 4, title: 'Export Your Data', description: 'Download responses as an Excel file for further analysis.' },
            ].map((item) => (
              <div key={item.step} className="flex items-start gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                  {item.step}
                </div>
                <div>
                  <h3 className="font-semibold mb-1">{item.title}</h3>
                  <p className="text-muted-foreground">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to get started?</h2>
          <p className="text-muted-foreground mb-8">
            Create your first form in minutes. No credit card required.
          </p>
          <Button asChild size="lg">
            <Link href="/login">
              Start Building Forms
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <p className="text-sm text-muted-foreground mt-4">
            Demo credentials: admin@example.com / Password123
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-4">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            <span className="font-semibold">Smart Form Builder</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Built with Next.js, Tailwind CSS, and Recharts
          </p>
        </div>
      </footer>
    </main>
  )
}
