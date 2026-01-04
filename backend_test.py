import requests
import sys
import json
from datetime import datetime

class CareerMapIndiaAPITester:
    def __init__(self, base_url="https://career-pathfinder-34.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.submission_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, params=params)

            print(f"   Status: {response.status_code}")
            
            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed")
                try:
                    return True, response.json()
                except:
                    return True, response.text
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    print(f"   Response: {response.json()}")
                except:
                    print(f"   Response: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API", "GET", "", 200)

    def test_education_options(self):
        """Test education options endpoint with medical skills validation"""
        success, response = self.run_test("Education Options", "GET", "options/education", 200)
        if success:
            # Validate response structure
            required_keys = ['highest_education', 'streams', 'skills_by_domain']
            for key in required_keys:
                if key not in response:
                    print(f"❌ Missing key in response: {key}")
                    return False
            
            # Test medical skills in skills_by_domain.medical
            if 'skills_by_domain' in response and 'medical' in response['skills_by_domain']:
                medical_skills = response['skills_by_domain']['medical']
                expected_medical_skills = [
                    "Patient Care", "Clinical Assessment", "Medical Documentation", 
                    "First Aid & BLS", "Pharmacology", "Lab Testing", "Medical Imaging"
                ]
                
                found_skills = 0
                for skill in expected_medical_skills:
                    if skill in medical_skills:
                        found_skills += 1
                
                if found_skills >= 5:
                    print(f"✅ Medical skills validated - found {found_skills}/{len(expected_medical_skills)} expected skills")
                else:
                    print(f"❌ Medical skills incomplete - found only {found_skills}/{len(expected_medical_skills)} expected skills")
                    return False
            else:
                print("❌ Medical skills not found in skills_by_domain")
                return False
                
            print("✅ Education options structure validated")
        return success

    def test_career_submission(self):
        """Test career form submission with new college fields"""
        test_data = {
            "name": "Test Student",
            "email": "test@example.com",
            "phone": "9876543210",
            "age": 22,
            "highest_education": "BTech / BE",
            "stream_branch": "Computer Science (CSE)",
            "college_name": "IIT Delhi",
            "college_location": "New Delhi",
            "current_year": "Final Year",
            "passing_year": "2025",
            "subjects_studied": ["Data Structures", "Algorithms", "Database"],
            "skills": ["Python", "Java", "SQL"],
            "interests": ["Technology", "Business"],
            "location_tier": "Tier-1",
            "time_available": "2-3 hrs",
            "financial_pressure": "Medium",
            "career_goal": "job"
        }
        
        success, response = self.run_test("Career Submission", "POST", "career/submit", 200, test_data)
        if success and 'submission_id' in response:
            self.submission_id = response['submission_id']
            print(f"✅ Submission ID: {self.submission_id}")
            
            # Validate response structure
            required_keys = ['success', 'submission_id', 'career_results', 'resume_data']
            for key in required_keys:
                if key not in response:
                    print(f"❌ Missing key in response: {key}")
                    return False
            
            # Check career results structure
            career_results = response['career_results']
            if 'careers' not in career_results or not career_results['careers']:
                print("❌ No careers found in results")
                return False
                
            print(f"✅ Found {len(career_results['careers'])} career suggestions")
            
            # Check resume data includes college info
            resume_data = response['resume_data']
            if 'education' in resume_data and 'college' in resume_data['education']:
                print("✅ Resume data includes college information")
            else:
                print("❌ Resume data missing college information")
                return False
                
            return True
        return False

    def test_get_submission(self):
        """Test getting submission by ID"""
        if not self.submission_id:
            print("❌ No submission ID available for testing")
            return False
            
        success, response = self.run_test("Get Submission", "GET", f"career/submission/{self.submission_id}", 200)
        if success:
            # Validate submission structure
            required_keys = ['id', 'form_data', 'career_results', 'resume_data', 'payment_status']
            for key in required_keys:
                if key not in response:
                    print(f"❌ Missing key in submission: {key}")
                    return False
            print("✅ Submission structure validated")
        return success

    def test_payment_order_creation(self):
        """Test payment order creation"""
        if not self.submission_id:
            print("❌ No submission ID available for payment testing")
            return False
            
        payment_data = {
            "submission_id": self.submission_id,
            "amount": 19900
        }
        
        success, response = self.run_test("Payment Order Creation", "POST", "payment/create-order", 200, payment_data)
        if success:
            # Should return order details (mock or real)
            required_keys = ['success', 'order_id', 'amount', 'currency']
            for key in required_keys:
                if key not in response:
                    print(f"❌ Missing key in payment response: {key}")
                    return False
            print("✅ Payment order structure validated")
        return success

    def test_mock_payment_success(self):
        """Test mock payment success for demo mode"""
        if not self.submission_id:
            print("❌ No submission ID available for mock payment testing")
            return False
            
        success, response = self.run_test("Mock Payment Success", "POST", f"payment/mock-success?submission_id={self.submission_id}", 200)
        if success and response.get('success'):
            print("✅ Mock payment completed successfully")
            return True
        return False

    def test_medical_nursing_career_mapping(self):
        """Test nursing student gets nursing-specific careers"""
        nursing_data = {
            "name": "Nursing Student",
            "email": "nursing@example.com",
            "phone": "9876543210",
            "age": 21,
            "highest_education": "Bachelor's Degree",
            "stream_branch": "Nursing (BSc/GNM)",
            "college_name": "Medical College",
            "college_location": "Mumbai",
            "current_year": "Final Year",
            "passing_year": "2025",
            "subjects_studied": ["Anatomy", "Physiology", "Nursing Care"],
            "skills": ["Patient Care", "Clinical Assessment", "First Aid & BLS"],
            "interests": ["Healthcare", "Patient Care"],
            "location_tier": "Tier-1",
            "time_available": "2-3 hrs",
            "financial_pressure": "Medium",
            "career_goal": "job"
        }
        
        success, response = self.run_test("Nursing Career Mapping", "POST", "career/submit", 200, nursing_data)
        if success and 'career_results' in response:
            careers = response['career_results']['careers']
            career_titles = [c['title'] for c in careers]
            
            expected_nursing_careers = ["Staff Nurse", "Hospital Administrator"]
            found_careers = [c for c in expected_nursing_careers if c in career_titles]
            
            if len(found_careers) >= 1:
                print(f"✅ Nursing careers found: {found_careers}")
                return True
            else:
                print(f"❌ Expected nursing careers not found. Got: {career_titles[:3]}")
                return False
        return False

    def test_pharmacy_career_mapping(self):
        """Test pharmacy student gets pharmacy-specific careers"""
        pharmacy_data = {
            "name": "Pharmacy Student",
            "email": "pharmacy@example.com",
            "phone": "9876543210",
            "age": 22,
            "highest_education": "Bachelor's Degree",
            "stream_branch": "Pharmacy (BPharm/DPharm)",
            "college_name": "Pharmacy College",
            "college_location": "Delhi",
            "current_year": "Final Year",
            "passing_year": "2025",
            "subjects_studied": ["Pharmacology", "Drug Chemistry"],
            "skills": ["Pharmacology", "Patient Counseling", "Medical Knowledge"],
            "interests": ["Healthcare", "Medicine"],
            "location_tier": "Tier-1",
            "time_available": "2-3 hrs",
            "financial_pressure": "Medium",
            "career_goal": "job"
        }
        
        success, response = self.run_test("Pharmacy Career Mapping", "POST", "career/submit", 200, pharmacy_data)
        if success and 'career_results' in response:
            careers = response['career_results']['careers']
            career_titles = [c['title'] for c in careers]
            
            expected_pharmacy_careers = ["Clinical Pharmacist", "Medical Representative"]
            found_careers = [c for c in expected_pharmacy_careers if c in career_titles]
            
            if len(found_careers) >= 1:
                print(f"✅ Pharmacy careers found: {found_careers}")
                return True
            else:
                print(f"❌ Expected pharmacy careers not found. Got: {career_titles[:3]}")
                return False
        return False

    def test_medical_30day_plan(self):
        """Test medical student gets medical-specific 30-day plan"""
        medical_data = {
            "name": "Medical Student",
            "email": "medical@example.com",
            "phone": "9876543210",
            "age": 23,
            "highest_education": "MBBS / Medical",
            "stream_branch": "MBBS",
            "college_name": "Medical College",
            "college_location": "Chennai",
            "current_year": "Final Year",
            "passing_year": "2025",
            "subjects_studied": ["Medicine", "Surgery", "Pathology"],
            "skills": ["Clinical Assessment", "Patient Care", "Medical Documentation"],
            "interests": ["Healthcare", "Medicine"],
            "location_tier": "Tier-1",
            "time_available": "2-3 hrs",
            "financial_pressure": "Medium",
            "career_goal": "job"
        }
        
        success, response = self.run_test("Medical 30-day Plan", "POST", "career/submit", 200, medical_data)
        if success and 'career_results' in response:
            checklist = response['career_results'].get('checklist', [])
            
            # Check for medical-specific steps
            medical_keywords = ["licensing", "medical CV", "clinical", "hospital", "Medical Council"]
            found_medical_steps = 0
            
            for item in checklist:
                action = item.get('action', '').lower()
                for keyword in medical_keywords:
                    if keyword.lower() in action:
                        found_medical_steps += 1
                        break
            
            if found_medical_steps >= 3:
                print(f"✅ Medical-specific 30-day plan validated - found {found_medical_steps} medical steps")
                return True
            else:
                print(f"❌ Medical 30-day plan not specific enough - found only {found_medical_steps} medical steps")
                return False
        return False

    def test_commerce_30day_plan(self):
        """Test commerce student gets commerce-specific 30-day plan"""
        commerce_data = {
            "name": "Commerce Student",
            "email": "commerce@example.com",
            "phone": "9876543210",
            "age": 21,
            "highest_education": "BBA / BCom",
            "stream_branch": "Finance",
            "college_name": "Commerce College",
            "college_location": "Pune",
            "current_year": "Final Year",
            "passing_year": "2025",
            "subjects_studied": ["Accounting", "Finance", "Taxation"],
            "skills": ["Accounting", "Tally", "Excel"],
            "interests": ["Finance", "Business"],
            "location_tier": "Tier-2",
            "time_available": "2-3 hrs",
            "financial_pressure": "Medium",
            "career_goal": "job"
        }
        
        success, response = self.run_test("Commerce 30-day Plan", "POST", "career/submit", 200, commerce_data)
        if success and 'career_results' in response:
            checklist = response['career_results'].get('checklist', [])
            
            # Check for commerce-specific steps
            commerce_keywords = ["CA", "Tally", "banking", "accounting", "GST", "finance"]
            found_commerce_steps = 0
            
            for item in checklist:
                action = item.get('action', '').lower()
                for keyword in commerce_keywords:
                    if keyword.lower() in action:
                        found_commerce_steps += 1
                        break
            
            if found_commerce_steps >= 3:
                print(f"✅ Commerce-specific 30-day plan validated - found {found_commerce_steps} commerce steps")
                return True
            else:
                print(f"❌ Commerce 30-day plan not specific enough - found only {found_commerce_steps} commerce steps")
                return False
        return False

    def test_engineering_30day_plan(self):
        """Test engineering student gets tech-specific 30-day plan"""
        engineering_data = {
            "name": "Engineering Student",
            "email": "engineering@example.com",
            "phone": "9876543210",
            "age": 22,
            "highest_education": "BTech / BE",
            "stream_branch": "Computer Science (CSE)",
            "college_name": "Engineering College",
            "college_location": "Bangalore",
            "current_year": "Final Year",
            "passing_year": "2025",
            "subjects_studied": ["Data Structures", "Algorithms", "Database"],
            "skills": ["Python", "Java", "SQL"],
            "interests": ["Technology", "Software"],
            "location_tier": "Tier-1",
            "time_available": "2-3 hrs",
            "financial_pressure": "Medium",
            "career_goal": "job"
        }
        
        success, response = self.run_test("Engineering 30-day Plan", "POST", "career/submit", 200, engineering_data)
        if success and 'career_results' in response:
            checklist = response['career_results'].get('checklist', [])
            
            # Check for tech-specific steps
            tech_keywords = ["DSA", "LeetCode", "GitHub", "portfolio", "technical", "programming"]
            found_tech_steps = 0
            
            for item in checklist:
                action = item.get('action', '').lower()
                for keyword in tech_keywords:
                    if keyword.lower() in action:
                        found_tech_steps += 1
                        break
            
            if found_tech_steps >= 3:
                print(f"✅ Engineering-specific 30-day plan validated - found {found_tech_steps} tech steps")
                return True
            else:
                print(f"❌ Engineering 30-day plan not specific enough - found only {found_tech_steps} tech steps")
                return False
        return False

    def test_invalid_endpoints(self):
        """Test invalid endpoints return proper errors"""
        # Test non-existent submission
        success, _ = self.run_test("Invalid Submission ID", "GET", "career/submission/invalid-id", 404)
        return success

def main():
    print("🚀 Starting CAREERMAPINDIA Backend API Tests")
    print("=" * 60)
    
    tester = CareerMapIndiaAPITester()
    
    # Run all tests
    tests = [
        tester.test_root_endpoint,
        tester.test_education_options,
        tester.test_career_submission,
        tester.test_get_submission,
        tester.test_medical_nursing_career_mapping,
        tester.test_pharmacy_career_mapping,
        tester.test_medical_30day_plan,
        tester.test_commerce_30day_plan,
        tester.test_engineering_30day_plan,
        tester.test_payment_order_creation,
        tester.test_mock_payment_success,
        tester.test_invalid_endpoints
    ]
    
    for test in tests:
        test()
    
    # Print summary
    print("\n" + "=" * 60)
    print(f"📊 Test Summary: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All backend tests passed!")
        return 0
    else:
        print("❌ Some backend tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())