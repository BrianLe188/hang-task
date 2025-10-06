/* eslint-disable @typescript-eslint/no-unused-vars */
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
import { googleSignIn } from "@/actions/auth";
import { cn } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { IconBrandGoogle, IconLoader } from "@tabler/icons-react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { useTranslations } from "next-intl";

const formSchema = z.object({
  email: z.string().min(2).max(50),
  password: z.string(),
});

export default function LoginForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  const router = useRouter();
  const t = useTranslations();

  const [isCredentialLoading, setIsCredentialLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsCredentialLoading(true);
    try {
      const result = await signIn("credentials", {
        ...values,
        redirect: false,
      });

      if (result?.error) {
        return toast.error("Invalid email or password.");
      }

      router.push("/");
    } catch (error) {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsCredentialLoading(false);
    }
  };

  return (
    <>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className={cn("flex flex-col gap-6", className)}
          {...props}
        >
          <div className="flex flex-col items-center gap-2 text-center">
            <h1 className="text-2xl font-bold">{t("auth.login.title")}</h1>
            <p className="text-muted-foreground text-sm text-balance">
              {t("auth.login.description")}
            </p>
          </div>
          <div className="grid gap-6">
            <FormField
              name="email"
              render={({ field }) => (
                <FormItem className="grid gap-3">
                  <FormLabel htmlFor={field.name}>Email</FormLabel>
                  <FormControl>
                    <Input
                      id={field.name}
                      type="email"
                      placeholder="m@example.com"
                      required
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
                <FormItem>
                  <div className="flex items-center">
                    <FormLabel htmlFor={field.name}>
                      {t("auth.password")}
                    </FormLabel>
                    <Link
                      href="#"
                      className="ml-auto text-sm underline-offset-4 hover:underline"
                    >
                      {t("auth.login.forgot_password")}
                    </Link>
                  </div>
                  <FormControl>
                    <Input
                      id="password"
                      type="password"
                      required
                      {...field}
                      placeholder="*******"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full">
              {isCredentialLoading ? (
                <IconLoader className="animate-spin repeat-infinite" />
              ) : (
                t("auth.login.index")
              )}
            </Button>
          </div>
        </form>
      </Form>
      <div className="after:border-border relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t my-6">
        <span className="bg-background text-muted-foreground relative z-10 px-2">
          {t("auth.login.or_continue_with")}
        </span>
      </div>
      <Button variant="outline" className="w-full mb-6" onClick={googleSignIn}>
        <IconBrandGoogle />
        {t("auth.login.login_with_google")}
      </Button>
      <div className="text-center text-sm">
        {t("auth.login.dont_have_an_account")}{" "}
        <Link href="#" className="underline underline-offset-4">
          Sign up
        </Link>
      </div>
    </>
  );
}
