// Global state
        let userPoints = 1250;
        let userContributions = 47;
        let plasticRecycled = 23.5;

        // Modal functions
        function showContributeModal() {
            if (checkAuth()) {
                document.getElementById('contributeModal').classList.add('active');
                setupContributionForm();
            }
        }

        function showSmartBinStatus() {
            document.getElementById('smartBinModal').classList.add('active');
        }

        function showRewardsModal() {
            document.getElementById('rewardsModal').classList.add('active');
        }

        function closeModal(modalId) {
            document.getElementById(modalId).classList.remove('active');
        }

        // Profile page functions
        function showProfilePage() {
            document.getElementById('profilePage').classList.remove('hidden');
            updateProfileStats();
        }

        function hideProfilePage() {
            document.getElementById('profilePage').classList.add('hidden');
        }

        function showEditProfile() {
            document.getElementById('editProfileModal').classList.add('active');
        }

        function updateProfileStats() {
            document.getElementById('profileTotalPoints').textContent = userPoints.toLocaleString();
            document.getElementById('profileTotalContributions').textContent = userContributions;
            document.getElementById('profilePlasticRecycled').textContent = plasticRecycled.toFixed(1);
        }

        function saveProfile(event) {
            event.preventDefault();
            
            const name = document.getElementById('editName').value;
            const email = document.getElementById('editEmail').value;
            
            // Update profile display
            document.getElementById('profileName').textContent = name;
            document.getElementById('profileEmail').textContent = email;
            document.getElementById('userName').textContent = name;
            
            closeModal('editProfileModal');
            showSuccess('Profile Updated!', 'Your profile information has been successfully updated.');
        }

        // Smart Bin QR Scanner simulation
        function simulateQRScan() {
            closeModal('smartBinModal');
            
            // Simulate successful scan and auto-detection
            setTimeout(() => {
                const detectedItems = Math.floor(Math.random() * 5) + 1; // 1-5 items detected
                const pointsPerItem = Math.floor(Math.random() * 30) + 15; // 15-45 points per item
                const totalPoints = detectedItems * pointsPerItem;
                
                userPoints += totalPoints;
                userContributions += detectedItems;
                plasticRecycled += detectedItems * 0.4;
                
                updateStats();
                addActivity(`Smart bin detected ${detectedItems} items`, `+${totalPoints} points`, 'now');
                
                showSuccess('Smart Bin Contribution Claimed!', `The smart bin detected ${detectedItems} items you contributed. You earned ${totalPoints} points automatically!`);
            }, 1000);
        }



        // Reward redemption
        function redeemReward(rewardType, cost) {
            if (userPoints >= cost) {
                userPoints -= cost;
                updateStats();
                
                const rewardNames = {
                    pen: 'Eco-Friendly Pen',
                    plant: 'Plant Sapling',
                    coupon: 'Store Discount Coupon',
                    bottle: 'Reusable Water Bottle',
                    bag: 'Eco Shopping Bag',
                    premium: 'Eco Champion Kit'
                };
                
                addActivity(`Redeemed ${rewardNames[rewardType]}`, `-${cost} points`, 'now');
                showSuccess('Reward Redeemed!', `You successfully redeemed a ${rewardNames[rewardType]}! It will be delivered to your registered address.`);
                
                closeModal('rewardsModal');
            } else {
                showSuccess('Insufficient Points', `You need ${cost - userPoints} more points to redeem this reward. Keep contributing!`);
            }
        }

        // Update statistics display
        function updateStats() {
            document.getElementById('totalPoints').textContent = userPoints.toLocaleString();
            document.getElementById('totalContributions').textContent = userContributions;
            document.getElementById('plasticRecycled').textContent = plasticRecycled.toFixed(1);
        }

        // Contribution form functions
        function setupContributionForm() {
            const wasteTypeSelect = document.getElementById('wasteType');
            const quantityInput = document.getElementById('quantity');
            const pointsPreview = document.getElementById('pointsPreview');
            const estimatedPoints = document.getElementById('estimatedPoints');
            
            function updatePointsPreview() {
                const selectedOption = wasteTypeSelect.options[wasteTypeSelect.selectedIndex];
                const quantity = parseInt(quantityInput.value) || 0;
                
                if (selectedOption && selectedOption.dataset.points && quantity > 0) {
                    const pointsPerItem = parseInt(selectedOption.dataset.points);
                    const totalPoints = pointsPerItem * quantity;
                    
                    estimatedPoints.textContent = `${totalPoints} pts`;
                    pointsPreview.classList.remove('hidden');
                } else {
                    pointsPreview.classList.add('hidden');
                }
            }
            
            wasteTypeSelect.addEventListener('change', updatePointsPreview);
            quantityInput.addEventListener('input', updatePointsPreview);
            
            // Reset form
            document.getElementById('wasteType').value = '';
            document.getElementById('quantity').value = '';
            document.getElementById('location').value = '';
            document.getElementById('notes').value = '';
            pointsPreview.classList.add('hidden');
        }

        function submitContribution(event) {
            event.preventDefault();
            
            const wasteType = document.getElementById('wasteType').value;
            const quantity = parseInt(document.getElementById('quantity').value);
            const location = document.getElementById('location').value;
            const notes = document.getElementById('notes').value;
            
            const selectedOption = document.getElementById('wasteType').options[document.getElementById('wasteType').selectedIndex];
            const pointsPerItem = parseInt(selectedOption.dataset.points);
            const totalPoints = pointsPerItem * quantity;
            
            // Update user stats
            userPoints += totalPoints;
            userContributions += quantity;
            
            // Estimate plastic recycled (rough calculation)
            const plasticWeight = wasteType === 'plastic' ? quantity * 0.5 : 
                                 wasteType === 'aluminum' ? quantity * 0.3 :
                                 wasteType === 'glass' ? quantity * 0.8 : 
                                 quantity * 0.2;
            plasticRecycled += plasticWeight;
            
            updateStats();
            
            // Get waste type name and location name
            const wasteTypeNames = {
                plastic: 'Plastic Bottles',
                paper: 'Paper Waste',
                aluminum: 'Aluminum Cans',
                glass: 'Glass Containers',
                organic: 'Organic Waste',
                electronics: 'Electronics'
            };
            
            const locationNames = {
                'main-campus': 'Main Campus Bin #1',
                'cafeteria': 'Cafeteria Bin #2',
                'library': 'Library Bin #3',
                'garden': 'Garden Bin #4',
                'parking': 'Parking Lot Bin #5'
            };
            
            const activityText = `${wasteTypeNames[wasteType]} contributed`;
            const locationText = locationNames[location];
            
            addActivity(activityText, `+${totalPoints} points`, 'now');
            
            closeModal('contributeModal');
            showSuccess('Contribution Added!', `Successfully recorded ${quantity} ${wasteTypeNames[wasteType].toLowerCase()} at ${locationText}. You earned ${totalPoints} points!`);
        }

        // Add activity to recent activity list
        function addActivity(action, points, time) {
            const activityList = document.getElementById('activityList');
            const isPositive = points.startsWith('+');
            
            const activityItem = document.createElement('div');
            activityItem.className = `flex items-center space-x-3 sm:space-x-4 p-3 ${isPositive ? 'bg-green-50' : 'bg-red-50'} rounded-lg animate-slide-in`;
            activityItem.innerHTML = `
                <div class="w-8 h-8 sm:w-10 sm:h-10 ${isPositive ? 'bg-green-100' : 'bg-red-100'} rounded-full flex items-center justify-center flex-shrink-0">
                    <span class="${isPositive ? 'text-green-600' : 'text-red-600'} text-sm sm:text-base">${isPositive ? '➕' : '🎁'}</span>
                </div>
                <div class="flex-1 min-w-0">
                    <p class="font-medium text-gray-800 text-sm sm:text-base">${action}</p>
                    <p class="text-xs sm:text-sm text-gray-600">${time} • ${points}</p>
                </div>
                <span class="${isPositive ? 'text-green-600' : 'text-red-600'} font-semibold text-sm sm:text-base flex-shrink-0">${points}</span>
            `;
            
            activityList.insertBefore(activityItem, activityList.firstChild);
            
            // Keep only the latest 5 activities
            while (activityList.children.length > 5) {
                activityList.removeChild(activityList.lastChild);
            }
        }

        // Show success modal
        function showSuccess(title, message) {
            document.getElementById('successTitle').textContent = title;
            document.getElementById('successMessage').textContent = message;
            document.getElementById('successModal').classList.add('active');
        }

        // Close modals when clicking outside
        document.addEventListener('click', function(event) {
            if (event.target.classList.contains('modal')) {
                event.target.classList.remove('active');
            }
        });

        // Authentication functions
        let isLoggedIn = false; // Start logged in for demo

        function logout() {
            isLoggedIn = false;
            localStorage.removeItem('isLoggedIn'); // <-- Clear saved login state
            hideProfilePage();
            showLogin();
            showSuccess('Logged Out', 'You have been successfully logged out.');
        }


        function showLogin() {
            document.getElementById('loginPage').classList.remove('hidden');
            document.getElementById('signupPage').classList.add('hidden');
        }

        function showSignup() {
            document.getElementById('signupPage').classList.remove('hidden');
            document.getElementById('loginPage').classList.add('hidden');
        }

        function hideAuthPages() {
            document.getElementById('loginPage').classList.add('hidden');
            document.getElementById('signupPage').classList.add('hidden');
        }

        function handleLogin(event) {
            event.preventDefault();

            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;

            if (email === 'john.doe@example.com' && password === 'password123') {
                isLoggedIn = true;
                localStorage.setItem('isLoggedIn', 'true');  // <-- Save login state
                hideAuthPages();
                showSuccess('Welcome Back!', 'You have successfully logged in to your account.');
                document.getElementById('userName').textContent = 'John Doe';
            } else {
                showSuccess('Login Failed', 'Invalid email or password. Please try again.');
            }
        }


        function handleSignup(event) {
            event.preventDefault();
            
            const name = document.getElementById('signupName').value;
            const email = document.getElementById('signupEmail').value;
            const password = document.getElementById('signupPassword').value;
            const confirmPassword = document.getElementById('signupConfirmPassword').value;
            
            // Basic validation
            if (password !== confirmPassword) {
                showSuccess('Signup Failed', 'Passwords do not match. Please try again.');
                return;
            }
            
            if (password.length < 6) {
                showSuccess('Signup Failed', 'Password must be at least 6 characters long.');
                return;
            }
            
            // Demo signup success
            isLoggedIn = true;
            hideAuthPages();
            
            // Update user info
            document.getElementById('userName').textContent = name;
            document.getElementById('profileName').textContent = name;
            document.getElementById('profileEmail').textContent = email;
            document.getElementById('editName').value = name;
            document.getElementById('editEmail').value = email;
            
            showSuccess('Account Created!', `Welcome to Eco Brick Exchange, ${name}! Your account has been created successfully.`);
        }

        // Check authentication on page actions
        function checkAuth() {
            if (!isLoggedIn) {
                showLogin();
                return false;
            }
            return true;
        }

        // Override existing functions to check auth
        const originalShowProfilePage = showProfilePage;
        showProfilePage = function() {
            if (checkAuth()) {
                originalShowProfilePage();
            }
        };

        const originalShowSmartBinStatus = showSmartBinStatus;
        showSmartBinStatus = function() {
            if (checkAuth()) {
                originalShowSmartBinStatus();
            }
        };

        const originalRedeemReward = redeemReward;
        redeemReward = function(rewardType, cost) {
            if (checkAuth()) {
                originalRedeemReward(rewardType, cost);
            }
        };

        // Initialize the page
        document.addEventListener('DOMContentLoaded', function() {
            updateStats();
            isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';

            if (!isLoggedIn) {
                showLogin();
            }
        });

    

(function(){function c(){var b=a.contentDocument||a.contentWindow.document;if(b){var d=b.createElement('script');d.innerHTML="window.__CF$cv$params={r:'9653bb4ad3a9dd0d',t:'MTc1MzUzMTE3My4wMDAwMDA='};var a=document.createElement('script');a.nonce='';a.src='/cdn-cgi/challenge-platform/scripts/jsd/main.js';document.getElementsByTagName('head')[0].appendChild(a);";b.getElementsByTagName('head')[0].appendChild(d)}}if(document.body){var a=document.createElement('iframe');a.height=1;a.width=1;a.style.position='absolute';a.style.top=0;a.style.left=0;a.style.border='none';a.style.visibility='hidden';document.body.appendChild(a);if('loading'!==document.readyState)c();else if(window.addEventListener)document.addEventListener('DOMContentLoaded',c);else{var e=document.onreadystatechange||function(){};document.onreadystatechange=function(b){e(b);'loading'!==document.readyState&&(document.onreadystatechange=e,c())}}}})();