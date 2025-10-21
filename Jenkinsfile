pipeline {
  agent any
  environment {
    AWS_REGION = "ap-south-1"                     // change if different
    ECR_REPO   = "my-ecom-repo"                   // existing or new ECR repo name
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('Set AWS Account Info') {
      steps {
        script {
          ACCOUNT_ID = sh(script: "aws sts get-caller-identity --query Account --output text", returnStdout: true).trim()
          ECR_URI = "${ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${ECR_REPO}"
          echo "ECR_URI: ${ECR_URI}"
        }
      }
    }

    stage('Build Docker Image') {
      steps {
        sh "docker build -t ${ECR_REPO}:${BUILD_NUMBER} ."
      }
    }

    stage('Push to ECR') {
      steps {
        withCredentials([usernamePassword(credentialsId: 'jenkins-ecr-user-creds', usernameVariable: 'AWS_ACCESS_KEY_ID', passwordVariable: 'AWS_SECRET_ACCESS_KEY')]) {
          sh '''
            export AWS_ACCESS_KEY_ID=${AWS_ACCESS_KEY_ID}
            export AWS_SECRET_ACCESS_KEY=${AWS_SECRET_ACCESS_KEY}
            aws configure set default.region ${AWS_REGION}

            ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
            ECR_URI=${ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${ECR_REPO}

            # login to ECR
            aws ecr get-login-password --region ${AWS_REGION} | docker login --username AWS --password-stdin ${ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com

            # create repo if missing
            aws ecr describe-repositories --repository-names ${ECR_REPO} --region ${AWS_REGION} || \
            aws ecr create-repository --repository-name ${ECR_REPO} --region ${AWS_REGION}

            # tag & push
            docker tag ${ECR_REPO}:${BUILD_NUMBER} ${ECR_URI}:${BUILD_NUMBER}
            docker push ${ECR_URI}:${BUILD_NUMBER}
          '''
        }
      }
    }
  }

  post {
    success {
      echo "✅ Docker image pushed to ECR successfully."
    }
    failure {
      echo "❌ Build failed. Check logs."
    }
  }
}

