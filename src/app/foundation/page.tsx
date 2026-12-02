"use client";

import { useState } from "react";
import { toast } from "sonner";
import { EditDialog } from "@/components/shared/edit-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { FormField } from "@/components/shared/form-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { StatusTabs } from "@/components/ui/status-tabs";
import { Textarea } from "@/components/ui/textarea";

export default function FoundationPage() {
  const [tab, setTab] = useState("all");
  const [editOpen, setEditOpen] = useState(false);

  return (
    <main className="mx-auto min-h-dvh max-w-6xl px-4 py-8 sm:px-6">
      <header data-aos="fade-up">
        <p className="text-sm font-semibold text-primary">Phase 1 foundation</p>
        <h1 className="mt-2 font-heading text-3xl font-semibold">
          NagarLink UI primitives
        </h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Responsive tokens and reusable interaction states. This page contains
          no live records or business operations.
        </p>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_18rem]">
        <section className="space-y-6">
          <Card data-aos="fade-up">
            <CardHeader>
              <h2 className="font-heading text-lg font-semibold">
                Status tabs
              </h2>
            </CardHeader>
            <CardContent>
              <StatusTabs
                value={tab}
                onValueChange={setTab}
                ariaLabel="Foundation status preview"
                tabs={[
                  { value: "all", label: "All" },
                  { value: "pending", label: "Pending" },
                  { value: "complete", label: "Complete" },
                ]}
              />
              <p className="mt-3 text-sm text-muted-foreground">
                Controlled tab value: <code>{tab}</code>
              </p>
            </CardContent>
          </Card>

          <Card data-aos="fade-up">
            <CardHeader>
              <h2 className="font-heading text-lg font-semibold">
                Form primitives
              </h2>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <FormField label="Text field" htmlFor="foundation-text">
                <Input id="foundation-text" placeholder="Text input" />
              </FormField>
              <FormField
                label="Field with helper"
                htmlFor="foundation-helper"
                description="Field-level guidance area"
              >
                <Input id="foundation-helper" placeholder="Helper input" />
              </FormField>
              <FormField
                label="Text area"
                htmlFor="foundation-area"
                className="sm:col-span-2"
              >
                <Textarea id="foundation-area" placeholder="Text area" />
              </FormField>
            </CardContent>
          </Card>

          <Card data-aos="fade-up">
            <CardHeader>
              <h2 className="font-heading text-lg font-semibold">
                Empty state
              </h2>
            </CardHeader>
            <CardContent>
              <EmptyState
                title="No foundation records"
                description="Production pages replace this primitive with real query data."
              />
            </CardContent>
          </Card>
        </section>

        <aside className="space-y-4" data-aos="fade-up">
          <Card>
            <CardHeader>
              <h2 className="font-heading text-lg font-semibold">Actions</h2>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Button onClick={() => setEditOpen(true)}>Open dialog</Button>
              <Button
                variant="outline"
                onClick={() => toast.success("Foundation toast")}
              >
                Show toast
              </Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <h2 className="font-heading text-lg font-semibold">
                Status badges
              </h2>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Badge>Neutral</Badge>
              <Badge variant="success">Success</Badge>
              <Badge variant="warning">Warning</Badge>
              <Badge variant="destructive">Destructive</Badge>
              <Badge variant="accent">Accent</Badge>
            </CardContent>
          </Card>
        </aside>
      </div>

      <EditDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        title="Foundation dialog"
        description="A reusable controlled dialog primitive."
        onSubmit={() => {
          toast.success("Dialog submit handler is ready");
          setEditOpen(false);
        }}
      >
        <FormField label="Dialog field" htmlFor="dialog-field">
          <Input id="dialog-field" placeholder="Enter a value" />
        </FormField>
      </EditDialog>
    </main>
  );
}
