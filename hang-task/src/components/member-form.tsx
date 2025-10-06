/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { zodResolver } from "@hookform/resolvers/zod";
import { IconLoader } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  UserBaseSchemaInfer,
  UserFormSchemaInfer,
  userFormSchema,
} from "@/validations/user";
import AvatarUpload from "@/components/upload/avatar-upload";
import { useTranslations } from "next-intl";
import { useToast } from "@/components/ui/toast";

const defaultValues = {};

interface MemberFormProps {
  initialData?: UserBaseSchemaInfer;
}

export default function MemberForm({ initialData }: MemberFormProps) {
  const t = useTranslations();

  const { toast } = useToast();

  const form = useForm<UserFormSchemaInfer>({
    resolver: zodResolver(userFormSchema),
    defaultValues: initialData || defaultValues,
  });

  const router = useRouter();

  const [isSubmiting, setIsSubmiting] = useState(false);

  const onSubmit = async (values: UserFormSchemaInfer) => {
    try {
      setIsSubmiting(true);

      let response = null;

      const body = JSON.stringify(values);

      if (initialData?.id) {
        response = await fetch(`/api/users/${initialData.id}`, {
          method: "PUT",
          body,
        });
      } else {
        response = await fetch("/api/users", {
          method: "POST",
          body,
        });
      }

      const data = await response.json();

      if (data) {
        toast({
          title: "Success",
          description: "Your action was completed successfully.",
          variant: "success",
        });
        router.push("/members");
      }
    } catch (error: any) {
      toast({
        title: "Error occurred!",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmiting(true);
    }
  };

  return (
    <Form {...form}>
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel defaultSize={60} minSize={40}>
          <div className="flex flex-col gap-4 overflow-y-auto pr-4 text-sm">
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="flex flex-col gap-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <FormField
                  name="name"
                  render={({ field }) => (
                    <FormItem className="flex flex-col gap-2">
                      <FormLabel htmlFor={field.name}>
                        {t("member.name")}
                      </FormLabel>
                      <FormControl>
                        <Input
                          id={field.name}
                          placeholder={t("member.enter_name")}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  name="email"
                  render={({ field }) => (
                    <FormItem className="flex flex-col gap-2">
                      <FormLabel htmlFor={field.name}>Email</FormLabel>
                      <FormControl>
                        <Input
                          id={field.name}
                          placeholder={t("member.enter_email")}
                          type="email"
                          autoComplete="email"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  name="password"
                  render={({ field }) => (
                    <FormItem className="flex flex-col gap-2">
                      <FormLabel htmlFor={field.name}>
                        {t("member.password")}
                      </FormLabel>
                      <FormControl>
                        <Input
                          id={field.name}
                          type="password"
                          placeholder={t("member.enter_password")}
                          autoComplete="new-password"
                          {...field}
                        />
                      </FormControl>
                      <small className="text-muted-foreground">
                        {t("member.mininum_3_characters")}
                      </small>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  name="phone"
                  render={({ field }) => (
                    <FormItem className="flex flex-col gap-2">
                      <FormLabel htmlFor={field.name}>
                        {t("member.phone")}
                      </FormLabel>
                      <FormControl>
                        <Input
                          id={field.name}
                          placeholder={t("member.enter_phone")}
                          type="tel"
                          autoComplete="tel"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <Button type="submit" className="mt-5">
                {isSubmiting ? (
                  <IconLoader className="animate-spin repeat-infinite" />
                ) : (
                  t("member.submit")
                )}
              </Button>
            </form>
          </div>
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize={40} minSize={40}>
          <FormField
            name="picture"
            render={({ field }) => (
              <FormItem className="w-full pl-4">
                <FormLabel className="text-md">{t("member.picture")}</FormLabel>
                <div className="flex justify-center">
                  <FormControl>
                    <AvatarUpload {...field} />
                  </FormControl>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        </ResizablePanel>
      </ResizablePanelGroup>
    </Form>
  );
}
