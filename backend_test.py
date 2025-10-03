#!/usr/bin/env python3
"""
WeFMCG Backend API Testing Suite
Comprehensive testing for all backend APIs including authentication, user management,
vehicle management, job management, and shop management.
"""

import asyncio
import aiohttp
import json
import logging
from typing import Dict, List, Optional, Any
from datetime import datetime
import sys
import os

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.StreamHandler(sys.stdout),
        logging.FileHandler('/app/backend_test.log')
    ]
)
logger = logging.getLogger(__name__)

class WeFMCGAPITester:
    def __init__(self, base_url: str):
        self.base_url = base_url.rstrip('/')
        self.session = None
        self.auth_token = None
        self.admin_user_id = None
        self.test_results = {
            'authentication': {},
            'user_management': {},
            'vehicle_management': {},
            'job_management': {},
            'shop_management': {},
            'summary': {
                'total_tests': 0,
                'passed': 0,
                'failed': 0,
                'errors': []
            }
        }
        
    async def __aenter__(self):
        self.session = aiohttp.ClientSession(
            timeout=aiohttp.ClientTimeout(total=30),
            connector=aiohttp.TCPConnector(ssl=False)
        )
        return self
        
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        if self.session:
            await self.session.close()
    
    def log_test_result(self, category: str, test_name: str, success: bool, details: str = "", response_data: Any = None):
        """Log test result and update summary"""
        self.test_results['summary']['total_tests'] += 1
        
        if success:
            self.test_results['summary']['passed'] += 1
            logger.info(f"✅ {category} - {test_name}: PASSED - {details}")
        else:
            self.test_results['summary']['failed'] += 1
            error_msg = f"❌ {category} - {test_name}: FAILED - {details}"
            logger.error(error_msg)
            self.test_results['summary']['errors'].append(error_msg)
        
        # Store detailed results
        if category not in self.test_results:
            self.test_results[category] = {}
        
        self.test_results[category][test_name] = {
            'success': success,
            'details': details,
            'response_data': response_data,
            'timestamp': datetime.now().isoformat()
        }
    
    async def make_request(self, method: str, endpoint: str, data: Dict = None, 
                          headers: Dict = None, auth_required: bool = True) -> tuple:
        """Make HTTP request with proper error handling"""
        # Remove /api prefix from endpoint since base_url already includes it
        if endpoint.startswith('/api'):
            endpoint = endpoint[4:]
        url = f"{self.base_url}{endpoint}"
        
        # Prepare headers
        request_headers = {'Content-Type': 'application/json'}
        if auth_required and self.auth_token:
            request_headers['Authorization'] = f'Bearer {self.auth_token}'
        if headers:
            request_headers.update(headers)
        
        try:
            logger.debug(f"Making {method} request to {url}")
            if data:
                logger.debug(f"Request data: {json.dumps(data, indent=2)}")
            
            async with self.session.request(
                method=method,
                url=url,
                json=data,
                headers=request_headers
            ) as response:
                response_text = await response.text()
                
                try:
                    response_data = json.loads(response_text) if response_text else {}
                except json.JSONDecodeError:
                    response_data = {'raw_response': response_text}
                
                logger.debug(f"Response status: {response.status}")
                logger.debug(f"Response data: {json.dumps(response_data, indent=2)}")
                
                return response.status, response_data
                
        except Exception as e:
            logger.error(f"Request failed: {str(e)}")
            return 500, {'error': str(e)}
    
    # ==================== AUTHENTICATION TESTS ====================
    
    async def test_health_check(self):
        """Test API health check endpoints"""
        logger.info("🔍 Testing Health Check Endpoints...")
        
        # Test root endpoint
        status, data = await self.make_request('GET', '/api/', auth_required=False)
        success = status == 200 and 'WeFMCG Business Management Platform API' in str(data)
        self.log_test_result('authentication', 'health_check_root', success, 
                           f"Status: {status}", data)
        
        # Test health endpoint
        status, data = await self.make_request('GET', '/api/health', auth_required=False)
        success = status == 200 and data.get('status') == 'healthy'
        self.log_test_result('authentication', 'health_check_detailed', success, 
                           f"Status: {status}, Health: {data.get('status')}", data)
    
    async def test_admin_login(self):
        """Test admin login with default credentials"""
        logger.info("🔐 Testing Admin Login...")
        
        login_data = {
            "email": "admin@wefmcg.com",
            "password": "Admin"
        }
        
        status, data = await self.make_request('POST', '/api/auth/login', 
                                             data=login_data, auth_required=False)
        
        success = status == 200 and 'access_token' in data
        if success:
            self.auth_token = data['access_token']
            logger.info(f"✅ Admin login successful, token obtained")
        
        self.log_test_result('authentication', 'admin_login', success, 
                           f"Status: {status}", data)
        
        return success
    
    async def test_token_verification(self):
        """Test token verification"""
        logger.info("🔍 Testing Token Verification...")
        
        if not self.auth_token:
            self.log_test_result('authentication', 'token_verification', False, 
                               "No auth token available")
            return False
        
        status, data = await self.make_request('GET', '/api/auth/verify-token')
        success = status == 200 and data.get('valid') == True
        
        self.log_test_result('authentication', 'token_verification', success, 
                           f"Status: {status}, Valid: {data.get('valid')}", data)
        
        return success
    
    async def test_get_current_user(self):
        """Test getting current user info"""
        logger.info("👤 Testing Get Current User...")
        
        status, data = await self.make_request('GET', '/api/auth/me')
        success = status == 200 and 'email' in data and data.get('email') == 'admin@wefmcg.com'
        
        if success:
            self.admin_user_id = data.get('id')
            logger.info(f"✅ Current user retrieved: {data.get('email')}")
        
        self.log_test_result('authentication', 'get_current_user', success, 
                           f"Status: {status}, Email: {data.get('email')}", data)
        
        return success
    
    async def test_user_registration(self):
        """Test user registration"""
        logger.info("📝 Testing User Registration...")
        
        registration_data = {
            "email": f"testuser_{datetime.now().strftime('%Y%m%d_%H%M%S')}@wefmcg.com",
            "password": "TestPassword123",
            "confirm_password": "TestPassword123",
            "first_name": "Test",
            "last_name": "User",
            "mobile_number": "9876543210",
            "role": "Employee"
        }
        
        status, data = await self.make_request('POST', '/api/auth/register', 
                                             data=registration_data, auth_required=False)
        
        success = status == 200 and 'email' in data
        self.log_test_result('authentication', 'user_registration', success, 
                           f"Status: {status}", data)
        
        return success
    
    # ==================== USER MANAGEMENT TESTS ====================
    
    async def test_get_all_users(self):
        """Test getting all users (Admin only)"""
        logger.info("👥 Testing Get All Users...")
        
        status, data = await self.make_request('GET', '/api/users/')
        success = status == 200 and isinstance(data, list)
        
        self.log_test_result('user_management', 'get_all_users', success, 
                           f"Status: {status}, Users count: {len(data) if isinstance(data, list) else 0}", 
                           data)
        
        return success
    
    async def test_user_statistics(self):
        """Test getting user statistics"""
        logger.info("📊 Testing User Statistics...")
        
        status, data = await self.make_request('GET', '/api/users/statistics')
        success = status == 200 and isinstance(data, dict)
        
        self.log_test_result('user_management', 'user_statistics', success, 
                           f"Status: {status}", data)
        
        return success
    
    async def test_search_users(self):
        """Test user search functionality"""
        logger.info("🔍 Testing User Search...")
        
        status, data = await self.make_request('GET', '/api/users/search?query=admin')
        success = status == 200 and isinstance(data, list)
        
        self.log_test_result('user_management', 'search_users', success, 
                           f"Status: {status}, Results: {len(data) if isinstance(data, list) else 0}", 
                           data)
        
        return success
    
    async def test_create_user(self):
        """Test creating a new user (Admin only)"""
        logger.info("➕ Testing Create User...")
        
        user_data = {
            "email": f"newuser_{datetime.now().strftime('%Y%m%d_%H%M%S')}@wefmcg.com",
            "password": "NewUserPassword123",
            "confirm_password": "NewUserPassword123",
            "first_name": "New",
            "last_name": "User",
            "mobile_number": "9876543211",
            "role": "Employee"
        }
        
        status, data = await self.make_request('POST', '/api/users/', data=user_data)
        success = status == 200 and 'email' in data
        
        self.log_test_result('user_management', 'create_user', success, 
                           f"Status: {status}", data)
        
        return success, data.get('id') if success else None
    
    # ==================== VEHICLE MANAGEMENT TESTS ====================
    
    async def test_get_all_vehicles(self):
        """Test getting all vehicles"""
        logger.info("🚗 Testing Get All Vehicles...")
        
        status, data = await self.make_request('GET', '/api/vehicles/')
        success = status == 200 and isinstance(data, list)
        
        self.log_test_result('vehicle_management', 'get_all_vehicles', success, 
                           f"Status: {status}, Vehicles count: {len(data) if isinstance(data, list) else 0}", 
                           data)
        
        return success
    
    async def test_vehicle_statistics(self):
        """Test getting vehicle statistics"""
        logger.info("📊 Testing Vehicle Statistics...")
        
        status, data = await self.make_request('GET', '/api/vehicles/statistics')
        success = status == 200 and isinstance(data, dict)
        
        self.log_test_result('vehicle_management', 'vehicle_statistics', success, 
                           f"Status: {status}", data)
        
        return success
    
    async def test_create_vehicle(self):
        """Test creating a new vehicle"""
        logger.info("➕ Testing Create Vehicle...")
        
        vehicle_data = {
            "registration_number": f"TEST{datetime.now().strftime('%Y%m%d%H%M')}",
            "vehicle_type": "Truck",
            "make": "Test Make",
            "model": "Test Model",
            "year": 2023,
            "capacity": "5 Tons"
        }
        
        status, data = await self.make_request('POST', '/api/vehicles/', data=vehicle_data)
        success = status == 200 and 'registration_number' in data
        
        self.log_test_result('vehicle_management', 'create_vehicle', success, 
                           f"Status: {status}", data)
        
        return success, data.get('id') if success else None
    
    async def test_get_all_drivers(self):
        """Test getting all drivers"""
        logger.info("👨‍💼 Testing Get All Drivers...")
        
        status, data = await self.make_request('GET', '/api/vehicles/drivers/')
        success = status == 200 and isinstance(data, list)
        
        self.log_test_result('vehicle_management', 'get_all_drivers', success, 
                           f"Status: {status}, Drivers count: {len(data) if isinstance(data, list) else 0}", 
                           data)
        
        return success
    
    async def test_create_driver(self):
        """Test creating a new driver"""
        logger.info("➕ Testing Create Driver...")
        
        driver_data = {
            "first_name": "Test",
            "last_name": "Driver",
            "phone_number": "9876543212",
            "license_number": f"DL{datetime.now().strftime('%Y%m%d%H%M')}",
            "email": f"driver_{datetime.now().strftime('%Y%m%d_%H%M%S')}@example.com",
            "address": "Test Address"
        }
        
        status, data = await self.make_request('POST', '/api/vehicles/drivers/', data=driver_data)
        success = status == 200 and 'license_number' in data
        
        self.log_test_result('vehicle_management', 'create_driver', success, 
                           f"Status: {status}", data)
        
        return success, data.get('id') if success else None
    
    # ==================== JOB MANAGEMENT TESTS ====================
    
    async def test_get_all_candidates(self):
        """Test getting all candidates"""
        logger.info("👨‍💼 Testing Get All Candidates...")
        
        status, data = await self.make_request('GET', '/api/jobs/candidates/')
        success = status == 200 and isinstance(data, list)
        
        self.log_test_result('job_management', 'get_all_candidates', success, 
                           f"Status: {status}, Candidates count: {len(data) if isinstance(data, list) else 0}", 
                           data)
        
        return success
    
    async def test_search_candidates(self):
        """Test candidate search functionality"""
        logger.info("🔍 Testing Candidate Search...")
        
        status, data = await self.make_request('GET', '/api/jobs/candidates/search?query=manager')
        success = status == 200 and isinstance(data, list)
        
        self.log_test_result('job_management', 'search_candidates', success, 
                           f"Status: {status}, Results: {len(data) if isinstance(data, list) else 0}", 
                           data)
        
        return success
    
    async def test_job_statistics(self):
        """Test getting job statistics"""
        logger.info("📊 Testing Job Statistics...")
        
        status, data = await self.make_request('GET', '/api/jobs/statistics')
        success = status == 200 and isinstance(data, dict)
        
        self.log_test_result('job_management', 'job_statistics', success, 
                           f"Status: {status}", data)
        
        return success
    
    async def test_create_candidate(self):
        """Test creating a new candidate"""
        logger.info("➕ Testing Create Candidate...")
        
        candidate_data = {
            "first_name": "Test",
            "last_name": "Candidate",
            "email": f"candidate_{datetime.now().strftime('%Y%m%d_%H%M%S')}@example.com",
            "phone_number": "9876543213",
            "current_location": "Mumbai",
            "target_role": "Sales",
            "experience_years": 3,
            "key_skills": ["Sales", "Customer Service"],
            "availability": "Immediate Joiner",
            "current_company": "Test Company",
            "target_salary": "50000"
        }
        
        status, data = await self.make_request('POST', '/api/jobs/candidates/', data=candidate_data)
        success = status == 200 and 'email' in data
        
        self.log_test_result('job_management', 'create_candidate', success, 
                           f"Status: {status}", data)
        
        return success, data.get('id') if success else None
    
    async def test_get_all_job_postings(self):
        """Test getting all job postings"""
        logger.info("💼 Testing Get All Job Postings...")
        
        status, data = await self.make_request('GET', '/api/jobs/postings/')
        success = status == 200 and isinstance(data, list)
        
        self.log_test_result('job_management', 'get_all_job_postings', success, 
                           f"Status: {status}, Job postings count: {len(data) if isinstance(data, list) else 0}", 
                           data)
        
        return success
    
    async def test_create_job_posting(self):
        """Test creating a new job posting"""
        logger.info("➕ Testing Create Job Posting...")
        
        job_data = {
            "title": f"Test Job {datetime.now().strftime('%Y%m%d_%H%M%S')}",
            "company_name": "Test Company",
            "job_role": "Sales",
            "location": "Mumbai",
            "experience_required": "1-3 years",
            "skills_required": ["Sales", "Communication"],
            "job_description": "This is a test job posting for sales role",
            "salary_range": "40000-60000"
        }
        
        status, data = await self.make_request('POST', '/api/jobs/postings/', data=job_data)
        success = status == 200 and 'title' in data
        
        self.log_test_result('job_management', 'create_job_posting', success, 
                           f"Status: {status}", data)
        
        return success, data.get('id') if success else None
    
    # ==================== SHOP MANAGEMENT TESTS ====================
    
    async def test_get_all_shops(self):
        """Test getting all shops"""
        logger.info("🏪 Testing Get All Shops...")
        
        status, data = await self.make_request('GET', '/api/shops/')
        success = status == 200 and isinstance(data, list)
        
        self.log_test_result('shop_management', 'get_all_shops', success, 
                           f"Status: {status}, Shops count: {len(data) if isinstance(data, list) else 0}", 
                           data)
        
        return success
    
    async def test_search_shops(self):
        """Test shop search functionality"""
        logger.info("🔍 Testing Shop Search...")
        
        status, data = await self.make_request('GET', '/api/shops/search?query=store')
        success = status == 200 and isinstance(data, list)
        
        self.log_test_result('shop_management', 'search_shops', success, 
                           f"Status: {status}, Results: {len(data) if isinstance(data, list) else 0}", 
                           data)
        
        return success
    
    async def test_shop_statistics(self):
        """Test getting shop statistics"""
        logger.info("📊 Testing Shop Statistics...")
        
        status, data = await self.make_request('GET', '/api/shops/statistics')
        success = status == 200 and isinstance(data, dict)
        
        self.log_test_result('shop_management', 'shop_statistics', success, 
                           f"Status: {status}", data)
        
        return success
    
    async def test_create_shop(self):
        """Test creating a new shop"""
        logger.info("➕ Testing Create Shop...")
        
        shop_data = {
            "name": f"Test Shop {datetime.now().strftime('%Y%m%d_%H%M%S')}",
            "gst_number": f"27AABCS{datetime.now().strftime('%Y%m%d')}1Z5",
            "phone_number": "9876543214",
            "address": "Test Address, Mumbai",
            "deals_with": ["Electronics", "Appliances"],
            "owner_name": "Test Owner",
            "email": f"shop_{datetime.now().strftime('%Y%m%d_%H%M%S')}@example.com",
            "city": "Mumbai",
            "state": "Maharashtra",
            "pincode": "400001"
        }
        
        status, data = await self.make_request('POST', '/api/shops/', data=shop_data)
        success = status == 200 and 'name' in data
        
        self.log_test_result('shop_management', 'create_shop', success, 
                           f"Status: {status}", data)
        
        return success, data.get('id') if success else None
    
    async def test_get_shops_with_feedback(self):
        """Test getting shops with feedback data"""
        logger.info("📝 Testing Get Shops with Feedback...")
        
        status, data = await self.make_request('GET', '/api/shops/with-feedback')
        success = status == 200 and isinstance(data, list)
        
        self.log_test_result('shop_management', 'get_shops_with_feedback', success, 
                           f"Status: {status}, Shops with feedback count: {len(data) if isinstance(data, list) else 0}", 
                           data)
        
        return success
    
    # ==================== SECURITY TESTS ====================
    
    async def test_unauthorized_access(self):
        """Test accessing protected endpoints without authentication"""
        logger.info("🔒 Testing Unauthorized Access...")
        
        # Temporarily remove auth token
        original_token = self.auth_token
        self.auth_token = None
        
        status, data = await self.make_request('GET', '/users/')
        success = status == 401  # Should be unauthorized
        
        # Restore auth token
        self.auth_token = original_token
        
        self.log_test_result('security', 'unauthorized_access', success, 
                           f"Status: {status} (Expected 401)", data)
        
        return success
    
    async def test_role_based_access(self):
        """Test role-based access control"""
        logger.info("🛡️ Testing Role-Based Access Control...")
        
        # Test with invalid token
        original_token = self.auth_token
        self.auth_token = "invalid_token"
        
        status, data = await self.make_request('GET', '/users/')
        success = status in [401, 403]  # Should be unauthorized or forbidden
        
        # Restore auth token
        self.auth_token = original_token
        
        self.log_test_result('security', 'role_based_access', success, 
                           f"Status: {status} (Expected 401/403)", data)
        
        return success

    # ==================== MAIN TEST RUNNER ====================
    
    async def run_all_tests(self):
        """Run all API tests in sequence"""
        logger.info("🚀 Starting WeFMCG Backend API Testing Suite...")
        logger.info(f"🌐 Testing against: {self.base_url}")
        
        try:
            # Health Check Tests
            await self.test_health_check()
            
            # Authentication Tests
            login_success = await self.test_admin_login()
            if not login_success:
                logger.error("❌ Admin login failed - cannot proceed with authenticated tests")
                return self.test_results
            
            await self.test_token_verification()
            await self.test_get_current_user()
            await self.test_user_registration()
            
            # User Management Tests
            await self.test_get_all_users()
            await self.test_user_statistics()
            await self.test_search_users()
            await self.test_create_user()
            
            # Vehicle Management Tests
            await self.test_get_all_vehicles()
            await self.test_vehicle_statistics()
            await self.test_create_vehicle()
            await self.test_get_all_drivers()
            await self.test_create_driver()
            
            # Job Management Tests
            await self.test_get_all_candidates()
            await self.test_search_candidates()
            await self.test_job_statistics()
            await self.test_create_candidate()
            await self.test_get_all_job_postings()
            await self.test_create_job_posting()
            
            # Shop Management Tests
            await self.test_get_all_shops()
            await self.test_search_shops()
            await self.test_shop_statistics()
            await self.test_create_shop()
            await self.test_get_shops_with_feedback()
            
            # Security Tests
            await self.test_unauthorized_access()
            await self.test_role_based_access()
            
        except Exception as e:
            logger.error(f"❌ Test suite failed with error: {str(e)}")
            self.test_results['summary']['errors'].append(f"Test suite error: {str(e)}")
        
        return self.test_results
    
    def print_summary(self):
        """Print test results summary"""
        summary = self.test_results['summary']
        
        print("\n" + "="*80)
        print("🧪 WeFMCG BACKEND API TEST RESULTS SUMMARY")
        print("="*80)
        print(f"📊 Total Tests: {summary['total_tests']}")
        print(f"✅ Passed: {summary['passed']}")
        print(f"❌ Failed: {summary['failed']}")
        print(f"📈 Success Rate: {(summary['passed']/summary['total_tests']*100):.1f}%" if summary['total_tests'] > 0 else "0%")
        
        if summary['errors']:
            print(f"\n❌ FAILED TESTS ({len(summary['errors'])}):")
            for error in summary['errors']:
                print(f"   • {error}")
        
        print("\n📋 DETAILED RESULTS BY CATEGORY:")
        for category, tests in self.test_results.items():
            if category == 'summary':
                continue
            
            category_tests = len(tests)
            category_passed = sum(1 for test in tests.values() if test.get('success', False))
            
            print(f"\n🔹 {category.upper().replace('_', ' ')} ({category_passed}/{category_tests})")
            for test_name, result in tests.items():
                status = "✅" if result['success'] else "❌"
                print(f"   {status} {test_name}: {result['details']}")
        
        print("\n" + "="*80)


async def main():
    """Main test runner"""
    # Get backend URL from environment or use default
    backend_url = "https://fmcg-dashboard-1.preview.emergentagent.com/api"
    
    logger.info(f"🧪 WeFMCG Backend API Testing Suite")
    logger.info(f"🌐 Target URL: {backend_url}")
    
    async with WeFMCGAPITester(backend_url) as tester:
        results = await tester.run_all_tests()
        tester.print_summary()
        
        # Save detailed results to file
        with open('/app/backend_test_results.json', 'w') as f:
            json.dump(results, f, indent=2, default=str)
        
        logger.info("📄 Detailed results saved to: /app/backend_test_results.json")
        
        # Return exit code based on test results
        failed_tests = results['summary']['failed']
        if failed_tests > 0:
            logger.error(f"❌ {failed_tests} tests failed")
            return 1
        else:
            logger.info("✅ All tests passed!")
            return 0


if __name__ == "__main__":
    exit_code = asyncio.run(main())
    sys.exit(exit_code)