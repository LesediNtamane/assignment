import * as React from 'react';
import { Box, Paper, Typography } from '@mui/material';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { zodResolver } from '@hookform/resolvers/zod';
import { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { SerializedError } from '@reduxjs/toolkit';

import { LoginRequest, LoginSchema } from '../../types';
import { LoginForm } from './login-form';
import { useLoginMutation } from '../../api/auth-api';
import { setUser } from '../../slice/auth-slice';
import { formatApiError } from '@/utils/helpers/format-api-error';
import { ApiError } from '@/components/errors';

export const LoginPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const methods = useForm<LoginRequest>({ resolver: zodResolver(LoginSchema) });
  const [apiErrors, setApiErrors] = React.useState<string[]>([]);

  const [login, { isLoading, error }] = useLoginMutation();

  //added consoles for debugging purposes
  const onSubmit = async (data: LoginRequest) => {
    console.log('🔄 Login attempt started with data:', data);
    setApiErrors([]); // Clear previous errors
    
    try {
      console.log('📡 Calling login API...');
      const result = await login(data).unwrap();
      console.log('✅ Login API response:', result);
      
      if (result) {
        console.log('👤 Setting user and navigating...');
        dispatch(setUser({ user: result }));
        navigate('/app');
      } else {
        console.log('❌ No user data received');
      }
    } catch (error) {
      console.log('💥 Login error caught:', error);
      const apiErrors = formatApiError(error as FetchBaseQueryError | SerializedError);
      setApiErrors(apiErrors);
    }
  };

  // Add effect to monitor loading state
  React.useEffect(() => {
    if (isLoading) {
      console.log('⏳ Login is loading...');
      
      // Set a timeout to log if request takes too long
      const timeoutId = setTimeout(() => {
        console.log('⚠️ Login request taking longer than 10 seconds');
      }, 10000);
      
      return () => clearTimeout(timeoutId);
    } else {
      console.log('✋ Login is not loading');
    }
  }, [isLoading]);

  // Log RTK Query error state
  React.useEffect(() => {
    if (error) {
      console.log('🚨 RTK Query error state:', error);
    }
  }, [error]);

  return (
    <Box
      component={Paper}
      sx={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        transform: 'translate(-50%, -50%)',
        overflow: 'auto',
        maxHeight: 'calc(100vh - 40px)'
      }}
    >
      <Box
        sx={{
          width: { xs: '300px', md: '400px' },
          border: '1px solid #f3f6f999',
          padding: '20px'
        }}
      >
        <Typography component='div' variant='h6'>
          Welcome to School Admin !
        </Typography>
        <Typography variant='subtitle1' color='text.secondary'>
          Sign in to continue.
        </Typography>
        <LoginForm
          methods={methods}
          onSubmit={methods.handleSubmit(onSubmit)}
          isFetching={isLoading}
        />
        <ApiError messages={apiErrors} />
        
        {/* Debug info - remove in production */}
        {process.env.NODE_ENV === 'development' && (
          <Box sx={{ mt: 2, p: 1, bgcolor: 'grey.100', fontSize: 12 }}>
            <div>Loading: {isLoading ? 'YES' : 'NO'}</div>
            <div>Error: {error ? 'YES' : 'NO'}</div>
          </Box>
        )}
      </Box>
    </Box>
  );
};