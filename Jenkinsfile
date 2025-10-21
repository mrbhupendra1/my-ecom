pipeline {
  agent any

  environment {
    AWS_REGION = "ap-south-1"
    ECR_REPO   = "my-ecom-repo"
  }

  stages {
    stage('Checkout Code') {
      steps {
        checkout scm
      }
    }

    stage('Build and Push to ECR') {
      steps {
        withCredentials([usernamePassword(credentialsId: 'jenkins-ecr-user-creds', usernameVariable: 'AWS_ACCESS_KEY_ID', passwordVariable: 'AWS_SECRET_ACCESS_KEY')]) {
          sh '''
            echo "===== AWS Configuring ====="
            export AWS_ACCESS_KEY_ID=${AWS_ACCESS_KEY_ID}
            export AWS_SECRET_ACCESS_KEY=${AWS_SECRET_ACCESS_KEY}
            aws configure set default.region ${AWS_REGION}
            
            echo "===== Getting AWS Account ID ====="
            ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
            echo "AWS Account ID: $ACCOUNT_ID"
            
            ECR_URI=${ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${ECR_REPO}

            echo "===== Logging in to ECR ====="
            aws ecr get-login-password --region ${AWS_REGION} | docker login --username AWS --password-stdin ${ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com

            echo "===== Creating Repository if not exists ====="
            aws ecr describe-repositories --repository-names ${ECR_REPO} --region ${AWS_REGION} || \
            aws ecr create-repository --repository-name ${ECR_REPO} --region ${AWS_REGION}

            echo "===== Building Docker Image ====="
            docker build -t ${ECR_REPO}:${BUILD_NUMBER} .

            echo "===== Tagging Image ====="
            docker tag ${ECR_REPO}:${BUILD_NUMBER} ${ECR_URI}:${BUILD_NUMBER}

            echo "===== Pushing Image to ECR ====="
            docker push ${ECR_URI}:${BUILD_NUMBER}

            echo "✅ Successfully pushed image to ECR: ${ECR_URI}:${BUILD_NUMBER}"
          '''
        }
      }
    }
  }

  post {
    success {
      echo "✅ Build and push completed successfully!"
    }
    failure {
      echo "❌ Build failed! Check Jenkins console logs."
    }
  }
}
