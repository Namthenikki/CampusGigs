import { User, FileText } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserProfile } from "@/components/profile/user-profile";
import { ApplicationHistory } from "@/components/profile/application-history";
import { currentUser, userApplications } from "@/lib/data";

export default function ProfilePage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">My Profile</h1>
        <p className="text-muted-foreground">Manage your information and track your applications.</p>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:w-[400px]">
          <TabsTrigger value="profile">
            <User className="mr-2 h-4 w-4" />
            My Info
          </TabsTrigger>
          <TabsTrigger value="applications">
            <FileText className="mr-2 h-4 w-4" />
            Application History
          </TabsTrigger>
        </TabsList>
        <TabsContent value="profile" className="mt-6">
          <UserProfile user={currentUser} />
        </TabsContent>
        <TabsContent value="applications" className="mt-6">
          <ApplicationHistory applications={userApplications} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
