
export function Footer() {
  return (
    <footer className="bg-background border-t border-border dark:border-white/10">
      <div className="container mx-auto flex flex-col items-center justify-between gap-4 py-6 px-4 text-sm text-muted-foreground md:flex-row">
        <p className="text-center md:text-left">
          © {new Date().getFullYear()} CampusGigs. All rights reserved.
        </p>
        <p className="text-center md:text-right">
          Developed by <span className="font-bold text-foreground">Nashim</span> | Team <span className="font-bold text-foreground">Null Pointers</span>
        </p>
      </div>
    </footer>
  );
}
