import { Link, useNavigate, useLocation } from "react-router";
import { useLoginMutation } from "../features/auth/authApi";
import { setCredentials } from "../features/auth/authSlice";
import { useAppDispatch } from "../app/hooks";
import { useForm } from "react-hook-form";
import Button from "../components/ui/Button.custom";
import Input from "../components/ui/Input";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginFormsValues } from "../features/auth/authSchema";


export default function Login(){
  const [login, {isLoading, error}] = useLoginMutation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/dashboard";

  const {
    register,
    handleSubmit,
    formState: {errors},
  } = useForm<LoginFormsValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: ""
    }
  });

  const onSubmit = async(values: LoginFormsValues) =>{
    try {
      const response = await login(values).unwrap();

      dispatch(
        setCredentials({
          user:{
            id: response.data.user.id,
            fullName: response.data.user.name,
            email: response.data.user.email
          },
          accessToken: response.data.accessToken,
        })
      );
      navigate(redirectTo, { replace: true });
    } catch (error) {
      console.error("Login failed:",error)
    }
  }

  return(
    <div className="flex min-h-screen items-center justify-center bg-bckground px-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-lg">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-primary">MeetIQ</h1>
          <p className="mt-2 text-muted-foreground">Welcome Back! Sign in to Your Account</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 noValidate">
          <div>
            <Input
              label= "Email"
              type="email"
              placeholder="Enter your Email"
              {...register("email")}
            />

            {errors.email &&(
              <p className="mt-1 text-sm text-destructive" role="alert">{errors.email.message}</p>
            )}
          </div>
          
          <div>
            <Input
              label="Password"
              type="password"
              placeholder="Enter your Password"
              {...register("password")}
            />

            {errors.password && (
              <p className="mt-1 text-sm text-destructive" role="alert">
                {errors.password.message} 
              </p>
            )}
          </div>


          {error &&(
            <p className="text-sm text-destructive" role="alert">
              {"data" in error &&
              error.data !== null &&
              typeof error.data === "object" &&
              "message" in error.data &&
              typeof error.data.message === "string" ? error.data.message : "Login failed. Please check your credentials "
              }
            </p>
          )}

          <div className="flex justify-end">
            <Link
                to="/forgot-password"
                className="text-sm text-indigo-400 hover:text-indig0-300 transitionn-colors"
            >
              Forgot Password?
            </Link>
          </div>

          
          <Button 
            type="submit" 
            className="w-full"
            disabled={isLoading}
            >
              {isLoading ? "Signing in...": "Sign In"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Dont have an Account?{" "}
          <Link 
            to="/register"
            className="font-semibold text-primary hover:underline"
          >
            Create Account
          </Link>
        </p>

        <p className="mt-6 text-center text-sm text-muted-foreground">Your AI-powered meeting assistant</p>
        
      </div>
    </div>
  )
}