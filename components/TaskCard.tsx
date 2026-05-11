import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export default function TaskCard() {
  return (
    <Card className="w-full max-w-md mx-auto shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-2xl font-bold tracking-tight">
              Implement Authentication
            </CardTitle>
            <CardDescription className="mt-1">
              Weekly Sprint: May 1 - May 7
            </CardDescription>
          </div>
          <Badge variant="secondary" className="font-semibold px-3 py-1">
            In Progress
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <p className="text-sm text-muted-foreground leading-relaxed">
          Set up NextAuth.js with JWT session strategy. Create custom sign-in
          and sign-up pages using our new UI components. Ensure protected routes
          are functioning properly.
        </p>

        <div className="space-y-2">
          <div className="flex justify-between text-sm font-medium">
            <span>Task Completion</span>
            <span>65%</span>
          </div>
          <Progress value={65} className="h-2" />
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">Next.js</Badge>
          <Badge variant="outline">Security</Badge>
          <Badge variant="outline">Frontend</Badge>
        </div>
      </CardContent>

      <CardFooter className="flex justify-between border-t pt-6">
        <Button
          variant="ghost"
          className="text-muted-foreground hover:text-accent"
        >
          View Details
        </Button>
        <Button className="bg-primary text-primary-foreground hover:bg-accent hover:text-accent-foreground transition-colors">
          Mark as Complete
        </Button>
      </CardFooter>
    </Card>
  );
}
