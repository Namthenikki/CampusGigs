import type { User } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Edit, Mail, Clock } from 'lucide-react';

interface UserProfileProps {
  user: User;
}

export function UserProfile({ user }: UserProfileProps) {
  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar className="h-20 w-20 border-4 border-primary/20">
            <AvatarImage src={user.avatarUrl} alt={user.name} data-ai-hint="person portrait" />
            <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div>
            <CardTitle className="text-2xl font-headline">{user.name}</CardTitle>
            <CardDescription className="flex items-center gap-2">
              <Mail className="h-4 w-4" /> {user.email}
            </CardDescription>
            <CardDescription className="flex items-center gap-2 mt-1">
              <Clock className="h-4 w-4" /> {user.availability}
            </CardDescription>
          </div>
        </div>
        <Button variant="outline">
          <Edit className="mr-2 h-4 w-4" />
          Edit Profile
        </Button>
      </CardHeader>
      <CardContent className="space-y-6 pt-4">
        <div>
          <h3 className="text-lg font-semibold font-headline mb-3">Skills</h3>
          <div className="flex flex-wrap gap-2">
            {user.skills.map((skill) => (
              <Badge key={skill} variant="secondary" className="text-base py-1 px-3">{skill}</Badge>
            ))}
          </div>
        </div>
        <div>
          <h3 className="text-lg font-semibold font-headline mb-3">Experience</h3>
          <ul className="space-y-2 list-disc list-inside text-muted-foreground">
            {user.experience.map((exp) => (
              <li key={exp}>{exp}</li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
